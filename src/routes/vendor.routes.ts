import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";

import {
  getVendors,
  getVendorById,
  getPublicVendorStore,
  registerVendor,
  updateVendorStatus,
} from "../controllers/vendor.controller";



import {
  getMyProductCoupon,
  createMyProductCoupon,
  updateMyCoupon,
  updateMyCouponStatus,
  deleteMyCoupon,
} from "../controllers/vendor/vendor-coupon-controller";

import {
  requireAuth,
  requireRole,
} from "../middleware/auth-middleware";
import { getMyProducts } from "../controllers/Product.controller";

const router = Router();

router.get("/store/:vendorId", getPublicVendorStore);

router.get(
  "/",
  requireAuth,
  requireRole("SUPER_ADMIN", "MANAGER", "ADMIN"),
  getVendors
);

router.get(
  "/me/products",
  requireAuth,
  requireRole("VENDOR", "SUPER_ADMIN", "MANAGER", "ADMIN"),
  getMyProducts
);

router.get(
  "/:id",
  requireAuth,
  requireRole("SUPER_ADMIN", "MANAGER", "ADMIN"),
  getVendorById
);

router.patch(
  "/:id/status",
  requireAuth,
  requireRole("SUPER_ADMIN", "MANAGER", "ADMIN"),
  updateVendorStatus
);

// Allowed document formats: PDF, JPG, JPEG, PNG, WebP
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const uploadVendorDocuments = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 20 * 1024 * 1024, // 20 MB per file
    files: 4,
    fields: 30,
    parts: 40,
  },

  fileFilter: (_req, file, callback) => {
    const mimeType = file.mimetype.toLowerCase();

    console.log("[VENDOR FILE FILTER HIT]", {
      filename: file.originalname,
      mimetype: mimeType,
      fieldName: file.fieldname,
    });

    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      callback(
        new Error(
          `Unsupported file type "${mimeType}". Allowed: PDF, JPG, JPEG, PNG, WebP.`
        )
      );
      return;
    }

    callback(null, true);
  },
});

// Accept four separate document fields
const handleUpload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  uploadVendorDocuments.fields([
    { name: "nidFrontDocument", maxCount: 1 },
    { name: "nidBackDocument", maxCount: 1 },
    { name: "tradeLicenseDocument", maxCount: 1 },
    { name: "tinDocument", maxCount: 1 },
  ])(req, res, (error: unknown) => {
    if (error) {
      console.error("[VENDOR UPLOAD ERROR]", error);

      if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
          res.status(400).json({
            success: false,
            message: "প্রতিটি ফাইলের সাইজ সর্বোচ্চ ২০ MB হতে পারবে।",
          });
          return;
        }

        if (error.code === "LIMIT_UNEXPECTED_FILE") {
          res.status(400).json({
            success: false,
            message:
              "অপ্রত্যাশিত ফাইল ফিল্ড। NID Front, NID Back, Trade License ও TIN-এর field name পরীক্ষা করো।",
          });
          return;
        }

        if (error.code === "LIMIT_FILE_COUNT") {
          res.status(400).json({
            success: false,
            message: "সর্বোচ্চ ৪টি ফাইল আপলোড করা যাবে।",
          });
          return;
        }

        if (error.code === "LIMIT_PART_COUNT") {
          res.status(400).json({
            success: false,
            message: "অনুরোধে অতিরিক্ত form fields বা files রয়েছে।",
          });
          return;
        }

        res.status(400).json({
          success: false,
          message: `File upload error: ${error.message}`,
        });
        return;
      }

      res.status(400).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "File upload failed.",
      });
      return;
    }

    next();
  });
};

// POST /api/vendors/register
router.post(
  "/register",
  handleUpload,
  (req: Request, _res: Response, next: NextFunction) => {
    console.log(
      "[VENDOR REGISTER] Content-Type:",
      req.headers["content-type"]
    );

    console.log(
      "[VENDOR REGISTER] Body fields:",
      Object.keys(req.body ?? {})
    );

    const files = req.files as
      | Record<string, Express.Multer.File[]>
      | undefined;

    console.log(
      "[VENDOR REGISTER] Uploaded files:",
      Object.entries(files ?? {}).map(([field, items]) => ({
        field,
        files: items.map((file) => ({
          name: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
        })),
      }))
    );

    next();
  },
  registerVendor
);

// Product coupon routes
// GET    /api/vendors/me/products/:productId/coupon
// POST   /api/vendors/me/products/:productId/coupon
// PUT    /api/vendors/me/products/:productId/coupon
// PATCH  /api/vendors/me/products/:productId/coupon/status
// DELETE /api/vendors/me/products/:productId/coupon
router.get(
  "/me/products/:productId/coupon",
  requireAuth,
  requireRole("VENDOR", "SUPER_ADMIN", "MANAGER"),
  getMyProductCoupon
);

router.post(
  "/me/products/:productId/coupon",
  requireAuth,
  requireRole("VENDOR", "SUPER_ADMIN", "MANAGER"),
  createMyProductCoupon
);

router.put(
  "/me/products/:productId/coupon",
  requireAuth,
  requireRole("VENDOR", "SUPER_ADMIN", "MANAGER"),
  updateMyCoupon
);

router.patch(
  "/me/products/:productId/coupon",
  requireAuth,
  requireRole("VENDOR", "SUPER_ADMIN", "MANAGER"),
  updateMyCoupon
);

router.patch(
  "/me/products/:productId/coupon/status",
  requireAuth,
  requireRole("VENDOR", "SUPER_ADMIN", "MANAGER"),
  updateMyCouponStatus
);

router.delete(
  "/me/products/:productId/coupon",
  requireAuth,
  requireRole("VENDOR", "SUPER_ADMIN", "MANAGER"),
  deleteMyCoupon
);

export default router;