import type { Request, Response } from "express";
import { prisma } from "../config/prisma";

const MAX_ADDRESSES = 10;
const REQUIRED = ["fullName", "phone", "division", "district", "upazila", "address"] as const;

type AuthedRequest = Request & { user?: { id: string } };

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function getCustomerId(req: AuthedRequest) {
  const userId = req.user?.id;
  if (!userId) throw new HttpError(401, "লগইন করতে হবে।");

  const customer = await prisma.customer.upsert({
    where: { userId },
    update: {},
    create: { userId },
    select: { id: true },
  });
  return customer.id;
}

function normalizeLabel(value: unknown) {
  const normalized = typeof value === "string" ? value.trim().toUpperCase() : "";
  if (normalized === "OFFICE") return "OFFICE";
  if (normalized === "OTHER") return "OTHER";
  return "HOME";
}

function readAddress(body: Record<string, unknown> = {}) {
  const text = (key: string) => (typeof body[key] === "string" ? (body[key] as string).trim() : "");

  if (REQUIRED.some((key) => !text(key))) {
    throw new HttpError(400, "নাম, ফোন, বিভাগ, জেলা, উপজেলা ও ঠিকানা সবগুলো দিন।");
  }
  const phone = text("phone").replace(/[\s-]/g, "");
  if (!/^(\+?88)?01[3-9]\d{8}$/.test(phone)) {
    throw new HttpError(400, "সঠিক মোবাইল নম্বর দিন।");
  }

  return {
    label: normalizeLabel(body.label),
    fullName: text("fullName"),
    phone,
    division: text("division"),
    district: text("district"),
    upazila: text("upazila"),
    area: text("area") || null,
    address: text("address"),
  };
}

async function findOwned(id: string, customerId: string) {
  const found = await prisma.customerAddress.findFirst({ where: { id, customerId } });
  if (!found) throw new HttpError(404, "ঠিকানা পাওয়া যায়নি।");
  return found;
}

function handle(action: (req: AuthedRequest, customerId: string) => Promise<unknown>) {
  return async (req: Request, res: Response) => {
    try {
      const customerId = await getCustomerId(req as AuthedRequest);
      const data = await action(req as AuthedRequest, customerId);
      return res.json({ success: true, data });
    } catch (error) {
      if (error instanceof HttpError) {
        return res.status(error.status).json({ success: false, error: error.message });
      }
      console.error("Customer Address Error:", error);
      return res.status(500).json({ success: false, error: "ঠিকানার কাজটি করা যায়নি।" });
    }
  };
}

export const listAddresses = handle((_req, customerId) =>
  prisma.customerAddress.findMany({
    where: { customerId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  }),
);

export const createAddress = handle(async (req, customerId) => {
  const data = readAddress(req.body);
  const count = await prisma.customerAddress.count({ where: { customerId } });
  if (count >= MAX_ADDRESSES) {
    throw new HttpError(400, `সর্বোচ্চ ${MAX_ADDRESSES}টি ঠিকানা রাখা যাবে।`);
  }

  const isDefault = count === 0 || req.body?.isDefault === true;
  return prisma.$transaction(async (tx) => {
    if (isDefault) await tx.customerAddress.updateMany({ where: { customerId }, data: { isDefault: false } });
    return tx.customerAddress.create({ data: { ...data, customerId, isDefault } });
  });
});

export const updateAddress = handle(async (req, customerId) => {
  const found = await findOwned(String(req.params.addressId), customerId);
  const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<string, unknown>;
  const hasAddressField = [...REQUIRED, "label", "area"].some((key) => key in body);

  if (!hasAddressField && body.isDefault === true) {
    return prisma.$transaction(async (tx) => {
      await tx.customerAddress.updateMany({ where: { customerId }, data: { isDefault: false } });
      return tx.customerAddress.update({ where: { id: found.id }, data: { isDefault: true } });
    });
  }

  const data = readAddress(body);
  const makeDefault = body.isDefault === true;

  return prisma.$transaction(async (tx) => {
    if (makeDefault) {
      await tx.customerAddress.updateMany({ where: { customerId }, data: { isDefault: false } });
    }
    return tx.customerAddress.update({
      where: { id: found.id },
      data: makeDefault ? { ...data, isDefault: true } : data,
    });
  });
});

export const setDefaultAddress = handle(async (req, customerId) => {
  const { id } = await findOwned(String(req.params.addressId), customerId);
  return prisma.$transaction(async (tx) => {
    await tx.customerAddress.updateMany({ where: { customerId }, data: { isDefault: false } });
    return tx.customerAddress.update({ where: { id }, data: { isDefault: true } });
  });
});

export const deleteAddress = handle(async (req, customerId) => {
  const found = await findOwned(String(req.params.addressId), customerId);
  await prisma.$transaction(async (tx) => {
    await tx.customerAddress.delete({ where: { id: found.id } });
    if (!found.isDefault) return;

    const next = await tx.customerAddress.findFirst({ where: { customerId }, orderBy: { createdAt: "desc" } });
    if (next) await tx.customerAddress.update({ where: { id: next.id }, data: { isDefault: true } });
  });
  return { id: found.id };
});