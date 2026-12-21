import { Response } from "express";
import { prisma } from "../../config/prisma";
import { AuthRequest } from "../../middleware/auth-middleware";
import {
  buildInvoicePdf,
  InvoiceData,
} from "../../services/vendor-invoice.service";

// Invoice is not issued for orders that did not complete as a sale.
const NO_INVOICE_STATUSES = ["CANCELLED", "RETURNED", "REFUNDED"];

function toNumber(value: unknown): number {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

// yyyymmdd in Bangladesh time, so the invoice number matches the printed date.
function dhakaDateStamp(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(date)
    .split("-");

  return parts.join("");
}

/**
 * GET /api/vendor/orders/:orderId/invoice
 * Returns a PDF invoice for one of the logged-in vendor's own orders.
 */
export const downloadVendorOrderInvoice = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const userId = req.user?.id;
    const orderId =
      typeof req.params.orderId === "string" ? req.params.orderId.trim() : "";

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "অনুগ্রহ করে লগইন করুন",
      });
    }

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: "সঠিক Order ID প্রয়োজন",
      });
    }

    const vendor = await prisma.vendor.findUnique({
      where: { userId },
      select: {
        id: true,
        status: true,
        storeName: true,
        user: { select: { phone: true, email: true } },
        settings: { select: { phone: true, email: true } },
        location: { select: { fullAddress: true } },
      },
    });

    if (!vendor || vendor.status !== "APPROVED") {
      return res.status(403).json({
        success: false,
        message: "অনুমোদিত vendor account প্রয়োজন",
      });
    }

    // The vendor can only ever download invoices of their OWN orders.
    const order = await prisma.vendorOrder.findFirst({
      where: { id: orderId, vendorId: vendor.id, deletedAt: null },
      include: {
        items: { orderBy: { createdAt: "asc" } },
        customer: { select: { fullName: true, phone: true } },
      },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "অর্ডার পাওয়া যায়নি",
      });
    }

    if (NO_INVOICE_STATUSES.includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: "বাতিল বা ফেরত হওয়া অর্ডারের invoice দেওয়া হয় না",
      });
    }

    const items = order.items.map((item) => ({
      name: item.productName,
      sku: item.sku,
      unitPrice: toNumber(item.unitPrice),
      quantity: item.quantity,
      totalPrice: toNumber(item.totalPrice),
    }));

    const itemsSum = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const subtotal = toNumber(order.subtotal) || itemsSum;
    const deliveryFee = toNumber(order.deliveryFee);
    const discount = toNumber(order.discount);
    const total = toNumber(order.totalAmount) || subtotal + deliveryFee - discount;

    const areaLine = [
      order.shippingUpazila,
      order.shippingDistrict,
      order.shippingDivision,
    ]
      .filter((part): part is string => Boolean(part && part.trim()))
      .join(", ");

    const invoiceNumber = `INV-${dhakaDateStamp(order.createdAt)}-${order.orderNumber
      .slice(-6)
      .toUpperCase()}`;

    const data: InvoiceData = {
      invoiceNumber,
      issueDate: order.createdAt,
      orderNumber: order.orderNumber,
      paymentStatus: order.paymentStatus,
      seller: {
        storeName: vendor.storeName,
        phone: vendor.settings?.phone || vendor.user?.phone || null,
        email: vendor.settings?.email || vendor.user?.email || null,
        address: vendor.location?.fullAddress || null,
      },
      customer: {
        name: order.shippingName || order.customer?.fullName || "Customer",
        phone: order.shippingPhone || order.customer?.phone || null,
        addressLines: [order.shippingAddress || "", areaLine].filter(Boolean),
      },
      items,
      subtotal,
      deliveryFee,
      discount,
      total,
    };

    const pdf = await buildInvoicePdf(data);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${invoiceNumber}.pdf"`,
    );
    res.setHeader("Content-Length", String(pdf.length));
    res.setHeader("Cache-Control", "private, no-store");

    return res.status(200).end(pdf);
  } catch (error) {
    console.error("downloadVendorOrderInvoice error:", error);

    return res.status(500).json({
      success: false,
      message: "Invoice তৈরি করা যায়নি",
    });
  }
};