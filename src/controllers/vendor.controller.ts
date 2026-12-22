import { Response } from "express";
import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { VendorStatus } from "@prisma/client";

import { prisma } from "../config/prisma";
import { AuthRequest } from "../middleware/auth-middleware";
import { createNotification } from "../services/notification-service";
import { hashPassword } from "../services/password.service";

const VENDOR_DOCS_ROOT = path.resolve(
  process.cwd(),
  "uploads",
  "vendor-documents"
);

const ALLOWED_VENDOR_STATUSES = new Set<string>(
  Object.values(VendorStatus)
);

export async function getVendors(_req: AuthRequest, res: Response) {
  try {
    const vendors = await prisma.vendor.findMany({
      select: {
        id: true,
        userId: true,
        storeName: true,
        businessCategory: true,
        status: true,
        createdAt: true,
        user: {
          select: {
            fullName: true,
            email: true,
            phone: true,
          },
        },
        location: {
          select: {
            division: true,
            district: true,
            upazila: true,
            area: true,
            fullAddress: true,
          },
        },
        storeChangeRequests: {
          where: { status: "PENDING" },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.json({
      success: true,
      data: vendors.map(({ user, storeChangeRequests, ...vendor }) => ({
        ...vendor,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        user,
        hasPendingChangeRequest: storeChangeRequests.length > 0,
        pendingChangeRequest: storeChangeRequests[0] ?? null,
      })),
    });
  } catch (error: unknown) {
    console.error("Fetch vendors error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to fetch vendors",
    });
  }
}

export async function getVendorById(req: AuthRequest, res: Response) {
  try {
    const id = req.params.id;
    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        error: "Invalid vendor id",
      });
    }

    const vendor = await prisma.vendor.findUnique({
      where: { id },
      include: {
        location: true,
        payout: true,
        settings: true,
      },
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        error: "Vendor not found",
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: vendor.userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        status: true,
      },
    });

    const changeRequests = await prisma.vendorStoreChangeRequest.findMany({
      where: { vendorId: vendor.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    });

    return res.json({
      success: true,
      data: {
        ...vendor,
        storeChangeRequests: changeRequests,
        user,
        fullName: user?.fullName ?? null,
        email: user?.email ?? null,
        phone: user?.phone ?? null,
        hasPendingChangeRequest: changeRequests.some(
          (request) => request.status === "PENDING"
        ),
        pendingChangeRequest:
          changeRequests.find((request) => request.status === "PENDING") ?? null,
      },
    });
  } catch (error: unknown) {
    console.error("Fetch vendor by id error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to fetch vendor details",
    });
  }
}

export async function getPublicVendorStore(
  req: AuthRequest,
  res: Response
) {
  try {
    const vendorId =
      typeof req.params.vendorId === "string"
        ? req.params.vendorId.trim()
        : "";

    if (!vendorId) {
      return res.status(400).json({
        success: false,
        message: "সঠিক Seller ID দিন।",
      });
    }

    const vendor = await prisma.vendor.findUnique({
      where: { id: vendorId },
      select: {
        id: true,
        storeName: true,
        businessCategory: true,
        status: true,
        location: {
          select: {
            division: true,
            district: true,
            upazila: true,
            area: true,
            fullAddress: true,
          },
        },
        settings: {
          select: {
            description: true,
            logoUrl: true,
            bannerUrl: true,
          },
        },
        user: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            email: true,
          },
        },
        products: {
          orderBy: { createdAt: "desc" },
          include: {
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
            pricing: {
              select: {
                customerRegularPrice: true,
                customerSalePrice: true,
              },
            },
            topRatedAttribute: true,
            newArrivalAttribute: true,
            flashSaleAttribute: true,
          },
        },
      },
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "এই Seller Store পাওয়া যায়নি।",
      });
    }

    const { products, ...store } = vendor;

    return res.status(200).json({
      success: true,
      data: {
        vendor: store,
        products,
      },
    });
  } catch (error: unknown) {
    console.error("Fetch public vendor store error:", error);
    return res.status(500).json({
      success: false,
      message: "Seller-এর প্রোডাক্ট লোড করা যায়নি।",
    });
  }
}

export async function updateVendorStatus(req: AuthRequest, res: Response) {
  try {
    const id = req.params.id;
    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        success: false,
        error: "Invalid vendor id",
      });
    }

    const rawStatus =
      typeof req.body?.status === "string"
        ? req.body.status.trim().toUpperCase()
        : "";

    if (!rawStatus || !ALLOWED_VENDOR_STATUSES.has(rawStatus)) {
      return res.status(400).json({
        success: false,
        error: `Invalid vendor status. Allowed statuses: ${Array.from(
          ALLOWED_VENDOR_STATUSES
        ).join(", ")}`,
      });
    }

    const nextStatus = rawStatus as VendorStatus;

    const existingVendor = await prisma.vendor.findUnique({
      where: { id },
      select: {
        id: true,
        userId: true,
        storeName: true,
        status: true,
      },
    });

    if (!existingVendor) {
      return res.status(404).json({
        success: false,
        error: "Vendor not found",
      });
    }

    const updatedVendor = await prisma.vendor.update({
      where: { id },
      data: {
        status: nextStatus,
      },
      include: {
        location: true,
        payout: true,
        settings: true,
      },
    });

    const user = await prisma.user.findUnique({
      where: { id: updatedVendor.userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        status: true,
      },
    });

    try {
      await createNotification({
        userId: updatedVendor.userId,
        type: "VENDOR_STATUS",
        title: "Vendor Status Updated",
        message: `${updatedVendor.storeName} স্টোরের স্ট্যাটাস ${nextStatus} করা হয়েছে।`,
        entityId: updatedVendor.id,
        entityType: "VENDOR",
      });
    } catch (notificationError) {
      console.error("Vendor status notification error:", notificationError);
    }

    return res.json({
      success: true,
      message: `Vendor status updated to ${nextStatus}`,
      data: {
        ...updatedVendor,
        user,
        fullName: user?.fullName ?? null,
        email: user?.email ?? null,
        phone: user?.phone ?? null,
      },
    });
  } catch (error: unknown) {
    console.error("Update vendor status error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to update vendor status",
    });
  }
}

// =====================================================
// REGISTER VENDOR
// =====================================================

export async function registerVendor(
  req: AuthRequest,
  res: Response
) {
  let createdUserId: string | null = null;
  let passwordHash = "";
  let databaseCreated = false;
  const uploadedPaths: string[] = [];

  let currentStep = "request received";

  try {
    console.log("[VENDOR REGISTER] Controller reached");

    const body = req.body;

    if (!body || typeof body !== "object") {
      return res.status(400).json({
        success: false,
        error: "Request body is missing. Check Multer middleware.",
      });
    }

    const {
      email,
      phone,
      fullName,
      password,
      storeName,
      businessAddress,
      businessCategory,
      nidNumber,
      tradeLicenseNumber,
      taxIdentificationNumber,
      payoutMethod,
      bankName,
      bankAccountNumber,
      bankAccountHolder,
      mobileBankingNumber,
      otp,
    } = body;

    const files = (req.files ?? {}) as Record<
      string,
      Express.Multer.File[]
    >;

    const nidFrontFile = files.nidFrontDocument?.[0];
    const nidBackFile = files.nidBackDocument?.[0];
    const tradeLicenseFile = files.tradeLicenseDocument?.[0];
    const tinFile = files.tinDocument?.[0];

    // 1. Validate required account fields
    if (
      !email ||
      !phone ||
      !fullName ||
      !password ||
      !String(email).trim() ||
      !String(phone).trim() ||
      !String(fullName).trim()
    ) {
      return res.status(400).json({
        success: false,
        error: "Name, email, phone and password are required.",
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        success: false,
        error: "Password must be at least 8 characters long.",
      });
    }

    if (!storeName || !String(storeName).trim()) {
      return res.status(400).json({
        success: false,
        error: "Store name is required.",
      });
    }

    if (!nidNumber || !String(nidNumber).trim()) {
      return res.status(400).json({
        success: false,
        error: "NID number is required.",
      });
    }

    if (!payoutMethod) {
      return res.status(400).json({
        success: false,
        error: "Payout method is required.",
      });
    }

    if (!nidFrontFile || !nidBackFile) {
      return res.status(400).json({
        success: false,
        error: "Please upload both NID front and back documents.",
      });
    }

    if (tradeLicenseNumber && !tradeLicenseFile) {
      return res.status(400).json({
        success: false,
        error: "Please upload the trade license document.",
      });
    }

    if (taxIdentificationNumber && !tinFile) {
      return res.status(400).json({
        success: false,
        error: "Please upload the TIN document.",
      });
    }

    // 2. Read location fields
    const locationInput =
      body.location && typeof body.location === "object"
        ? body.location
        : {};

    const division = locationInput.division ?? body.division;
    const district = locationInput.district ?? body.district;
    const upazila = locationInput.upazila ?? body.upazila;
    const area = locationInput.area ?? body.area;

    const fullAddress =
      locationInput.fullAddress ??
      locationInput.address ??
      body.fullAddress ??
      body.address ??
      businessAddress;

    if (
      !division ||
      !district ||
      !upazila ||
      !fullAddress
    ) {
      return res.status(400).json({
        success: false,
        error:
          "Division, district, upazila and full address are required.",
      });
    }

    if (!otp) {
      return res.status(400).json({
        success: false,
        error: "OTP is required.",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    // 3. Verify OTP
    currentStep = "OTP verification";

    const otpRecord = await prisma.otpVerification.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        error: "OTP not found. Please request a new OTP.",
      });
    }

    if (new Date() > otpRecord.expiresAt) {
      await prisma.otpVerification.deleteMany({
        where: {
          email: normalizedEmail,
        },
      });

      return res.status(400).json({
        success: false,
        error: "OTP has expired. Please request a new OTP.",
      });
    }

    if (otpRecord.otp !== String(otp).trim()) {
      return res.status(400).json({
        success: false,
        error: "Invalid OTP.",
      });
    }

    // 4. Check whether the email already exists
    currentStep = "existing user check";

    const existingUser = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

    if (existingUser) {
      const existingVendor = await prisma.vendor.findUnique({
        where: {
          userId: existingUser.id,
        },
      });

      return res.status(409).json({
        success: false,
        error: existingVendor
          ? "You are already registered as a vendor."
          : "This email is already registered. Please use another email.",
      });
    }

    currentStep = "password hashing";
    createdUserId = crypto.randomUUID();
    passwordHash = await hashPassword(String(password));

    // 6. Save documents to local server storage
    const uploadDocument = async (
      file: Express.Multer.File,
      documentType: string
    ): Promise<string> => {
      const mimeType = file.mimetype.toLowerCase();

      const extensionByMimeType: Record<string, string> = {
        "application/pdf": "pdf",
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
      };

      const extension = extensionByMimeType[mimeType];

      if (!extension) {
        throw new Error(
          `Unsupported file type for ${documentType}: ${mimeType}`
        );
      }

      const relativeFilePath = path.join(
        createdUserId!,
        `${documentType}-${crypto.randomUUID()}.${extension}`
      );
      const fullDiskPath = path.resolve(VENDOR_DOCS_ROOT, relativeFilePath);

      if (!fullDiskPath.startsWith(VENDOR_DOCS_ROOT)) {
        throw new Error(`Invalid destination path for ${documentType}`);
      }

      await fs.mkdir(path.dirname(fullDiskPath), { recursive: true });
      await fs.writeFile(fullDiskPath, file.buffer);

      uploadedPaths.push(fullDiskPath);

      return `vendor-documents/${relativeFilePath.split(path.sep).join("/")}`;
    };

    currentStep = "NID front document upload";
    const nidFrontDocumentPath = await uploadDocument(
      nidFrontFile,
      "nid-front"
    );

    currentStep = "NID back document upload";
    const nidBackDocumentPath = await uploadDocument(
      nidBackFile,
      "nid-back"
    );

    let tradeLicenseDocumentPath: string | null = null;

    if (tradeLicenseFile) {
      currentStep = "trade license document upload";
      tradeLicenseDocumentPath = await uploadDocument(
        tradeLicenseFile,
        "trade-license"
      );
    }

    let tinDocumentPath: string | null = null;

    if (tinFile) {
      currentStep = "TIN document upload";
      tinDocumentPath = await uploadDocument(tinFile, "tin");
    }

    // 7. Create user, vendor, location and payout in one transaction
    currentStep = "Prisma transaction";

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          id: createdUserId!,
          email: normalizedEmail,
          phone: String(phone).trim(),
          fullName: String(fullName).trim(),
          password: passwordHash,
          role: "VENDOR",
          status: "ACTIVE",
        },
      });

      const vendor = await tx.vendor.create({
        data: {
          userId: user.id,
          storeName: String(storeName).trim(),
          businessCategory: businessCategory || null,

          nidNumber: String(nidNumber).trim(),

          nidDocumentUrl: null,
          nidFrontDocumentUrl: nidFrontDocumentPath,
          nidBackDocumentUrl: nidBackDocumentPath,

          tradeLicenseNumber: tradeLicenseNumber || null,
          tradeLicenseDocUrl: tradeLicenseDocumentPath,

          taxIdentificationNumber: taxIdentificationNumber || null,
          tinDocUrl: tinDocumentPath,

          status: "PENDING",

          location: {
            create: {
              division: String(division).trim(),
              district: String(district).trim(),
              upazila: String(upazila).trim(),
              area: area ? String(area).trim() : null,
              fullAddress: String(fullAddress).trim(),
            },
          },

          payout: {
            create: {
              payoutMethod,
              bankName: bankName || null,
              bankAccountNumber: bankAccountNumber || null,
              bankAccountHolder: bankAccountHolder || null,
              mobileBankingNumber: mobileBankingNumber || null,
            },
          },
        },
        include: {
          location: true,
          payout: true,
        },
      });

      return { user, vendor };
    });

    databaseCreated = true;
    console.log("[VENDOR REGISTER] Prisma transaction completed");

    // 8. Remove OTP after successful registration
    try {
      currentStep = "OTP cleanup";

      await prisma.otpVerification.deleteMany({
        where: {
          email: normalizedEmail,
        },
      });
    } catch (otpCleanupError) {
      console.error(
        "[VENDOR REGISTER] OTP cleanup failed:",
        otpCleanupError
      );
    }

    // 9. Send notifications without failing registration
    try {
      currentStep = "admin notifications";

      const superAdmins = await prisma.user.findMany({
        where: {
          role: "SUPER_ADMIN",
        },
        select: {
          id: true,
        },
      });

      for (const admin of superAdmins) {
        try {
          await createNotification({
            userId: admin.id,
            type: "NEW_VENDOR",
            title: "নতুন Vendor Registration",
            message:
              `${result.vendor.storeName} নামে একটি নতুন vendor registration request এসেছে।`,
            entityId: result.vendor.id,
            entityType: "VENDOR",
          });
        } catch (singleNotificationError) {
          console.error(
            `[VENDOR REGISTER] Notification failed for admin ${admin.id}:`,
            singleNotificationError
          );
        }
      }
    } catch (notificationError) {
      console.error(
        "[VENDOR REGISTER] Admin notification error:",
        notificationError
      );
    }

    return res.status(201).json({
      success: true,
      message: "Vendor application submitted successfully!",

      user: {
        id: result.user.id,
        email: result.user.email,
        fullName: result.user.fullName,
        role: result.user.role,
      },

      vendor: {
        id: result.vendor.id,
        userId: result.vendor.userId,
        storeName: result.vendor.storeName,
        businessCategory: result.vendor.businessCategory,
        status: result.vendor.status,

        nidFrontDocumentUrl: result.vendor.nidFrontDocumentUrl,
        nidBackDocumentUrl: result.vendor.nidBackDocumentUrl,

        location: result.vendor.location,
        payout: result.vendor.payout,
      },
    });
  } catch (error: unknown) {
    console.error(
      `[VENDOR REGISTER] Failed at step: ${currentStep}`
    );

    if (error instanceof Error) {
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
    } else {
      console.error("Unknown error:", error);
    }

    if (!databaseCreated && uploadedPaths.length > 0) {
      for (const diskPath of uploadedPaths) {
        try {
          await fs.unlink(diskPath);
        } catch (cleanupError) {
          console.error(
            "[VENDOR REGISTER] Local file cleanup error:",
            cleanupError
          );
        }
      }
    }

    return res.status(500).json({
      success: false,
      error: "Vendor registration failed. Please try again.",
      failedAt: currentStep,
    });
  }
}