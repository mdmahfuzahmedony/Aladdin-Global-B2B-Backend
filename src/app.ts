import dotenv from "dotenv";
dotenv.config();

import path from "path";
import express from "express";
import cors from "cors";

import { prisma } from "./config/prisma";

// Existing routes
import userRoutes from "./routes/user-routes";
import vendorRoutes from "./routes/vendor.routes";
import otpRoutes from "./routes/otp.routes";
import managerRoutes from "./routes/manager.routes";
import wholesalerRoutes from "./routes/wholesaler.routes";
import affiliateRoutes from "./routes/affiliate.routes";
import categoryRoutes from "./routes/Category.routes";
import uploadRoutes from "./routes/upload.routes";
import productRoutes from "./routes/product.routes";
import brandRoutes from "./routes/Brand.routes";
import customerRoutes from "./routes/customer.routes";

import settingsRoutes from "./routes/admin/settings.routes";
import supportRoutes from "./routes/admin/support.routes";
import mediaRoutes from "./routes/admin/media.routes";
import notificationRoutes from "./routes/admin/notification-routes";
import activityRoutes from "./routes/admin/activity-routes";
import adminOverviewRoutes from "./routes/admin/admin-overview.routes";

import cartRoutes from "./routes/customer/cart.routes";
import wishlistRoutes from "./routes/customer/wishlist.routes";
import faqRoutes from "./routes/HomePage/FAQ.routes";
import customerNotificationRoutes from "./routes/customer/notification.routes";
import bannerRoutes from "./routes/admin/banner.routes";

import vendorOrderRoutes from "./routes/vendor/vendor-order-routes";
import customerOrderRoutes from "./routes/customer/customer-order-routes";
import adminOrderRoutes from "./routes/admin/admin-order.routes";

import vendorDashboardRoutes from "./routes/vendor/vendor-dashboard-routes";
import vendorEarningsRoutes from "./routes/vendor/vendor-earnings-routes";
import vendorReviewRoutes from "./routes/vendor/vendor-review-routes";
import productReviewRoutes from "./routes/product-review-routes";
import vendorReportsRoutes from "./routes/vendor/vendor-reports-routes";

import courierRoutes from "./routes/courier.routes";
import adminReportRoute from "./routes/admin/admin-report-route";
import adminFinanceRoutes from "./routes/admin/admin-finance-route";
import customerPaymentRoutes from "./routes/customer/customer-payment.routes";
import customerRewardRoutes from "./routes/customer/customer-reward-routes";
import paymentsRoutes from "./routes/payments/payments.routes";
import authRoutes from "./routes/auth.routes";

// Google OAuth
import googleDriveBackupRoutes from "./routes/vendor/googleDriveBackup.routes";
import backupAdminRoutes from "./routes/admin/backupAdmin.routes";
import {
  googleOAuthCallback,
} from "./controllers/vendor/googleDriveBackup.controller";
import googleAuthRoutes from "./routes/google-auth.routes";

// B2B Chat & Messaging
import chatRoutes from "./routes/chat.routes";

const app = express();

// =====================================================
// CORS
// =====================================================

const envOrigins = [
  process.env.FRONTEND_URL,
  process.env.FRONTEND_URLS,
]
  .filter((origin): origin is string => Boolean(origin))
  .flatMap((origin) => origin.split(","))
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const allowedOrigins = new Set([
  ...envOrigins,
  "https://aladdinglobalb2b.com",
  "https://www.aladdinglobalb2b.com",
  "https://admin.aladdinglobalb2b.com",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);

const isAllowedOrigin = (origin?: string): boolean => {
  if (!origin) return true;

  const normalized = origin.trim().replace(/\/+$/, "");

  if (allowedOrigins.has(normalized)) {
    return true;
  }

  // Allow project Vercel frontend & preview deployments
  if (
    /^https:\/\/[a-z0-9-]*(aladd?in|b2b|frontend)[a-z0-9-]*\.vercel\.app$/i.test(
      normalized,
    )
  ) {
    return true;
  }

  return false;
};

app.use(
  cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }

      console.error("CORS BLOCKED:", origin);
      return callback(null, false);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
    ],
    credentials: true,
    optionsSuccessStatus: 204,
  }),
);

// =====================================================
// BODY PARSER & STATIC UPLOADS
// =====================================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// =====================================================
// ROOT + TEST ROUTES
// =====================================================

app.get("/", (_req, res) => {
  return res.status(200).send("API is running...");
});

app.get("/api/health", (_req, res) => {
  return res.json({ status: "ok" });
});

// =====================================================
// CART + WISHLIST
// =====================================================

app.use("/api/customer/cart", cartRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);

// =====================================================
// BRAND + FAQ + BANNER + CUSTOMER NOTIFICATIONS
// =====================================================

app.use("/api/brands", brandRoutes);
app.use("/api/faqs", faqRoutes);
app.use("/api/banners", bannerRoutes);
app.use("/api/customer/notifications", customerNotificationRoutes);

// =====================================================
// ADMIN ROUTES
// =====================================================

app.use("/api/admin/activity", activityRoutes);
app.use("/api/admin/overview", adminOverviewRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/admin/notifications", notificationRoutes);
app.use("/api/vendors/reports", vendorReportsRoutes);
app.use("/api/admin/reports", adminReportRoute);
app.use("/api/admin/finance", adminFinanceRoutes);

// =====================================================
// USER + COURIER ROUTES
// =====================================================

app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/courier", courierRoutes);
app.use("/steadfast", courierRoutes);

// =====================================================
// SPECIFIC VENDOR ROUTES
// Keep these before /api/vendors
// =====================================================

app.use("/api/vendors/reviews", vendorReviewRoutes);
app.use("/api/vendors/earnings", vendorEarningsRoutes);
app.use("/api/vendors/dashboard", vendorDashboardRoutes);

// =====================================================
// GENERAL VENDOR ROUTES
// =====================================================

app.use("/api/vendors", vendorRoutes);
app.use("/api/vendor/orders", vendorOrderRoutes);

// =====================================================
// CUSTOMER ROUTES
// =====================================================

app.use("/api/customers", customerRoutes);
app.use("/api/customer/orders", customerOrderRoutes);
app.use("/api/customer/rewards", customerRewardRoutes);
app.use("/api/customers/rewards", customerRewardRoutes);

// =====================================================
// OTP
// =====================================================

app.use("/api/otp", otpRoutes);

// =====================================================
// B2B CHAT & MESSAGING
// =====================================================

app.use("/api/chat", chatRoutes);

// =====================================================
// PRODUCT ROUTES
// =====================================================

app.use("/api/products", productRoutes);
app.use("/api/products", productReviewRoutes);

// =====================================================
// PAYMENT ROUTES
// =====================================================

app.use("/api/payments", paymentsRoutes);
app.use("/api/customer/payments", customerPaymentRoutes);

// =====================================================
// ADMIN ORDERS
// =====================================================

app.use("/api/admin/orders", adminOrderRoutes);

// =====================================================
// GOOGLE OAUTH CALLBACK
//
// Google Login:
// /api/google/callback
//
// Google Drive Backup:
// /api/google/callback
//
// The google-auth.routes.ts checks the state prefix.
// If the state belongs to Google Login, it calls
// googleAuthCallback.
//
// Otherwise next() passes the request to
// googleOAuthCallback for Google Drive Backup.
//
// Keep this order.
// =====================================================

app.use("/api", googleAuthRoutes);

// Google Drive Backup callback fallback
app.get("/api/google/callback", googleOAuthCallback);

// =====================================================
// GOOGLE DRIVE BACKUP — VENDOR
// =====================================================

app.use("/api/vendor", googleDriveBackupRoutes);

// =====================================================
// BACKUP ADMIN DASHBOARD
// =====================================================

app.use("/api/admin/backups", backupAdminRoutes);

// =====================================================
// TEST USERS + DATABASE
// =====================================================

app.get("/api/test-users", async (_req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        status: true,
      },
    });

    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error: unknown) {
    console.error("Test Users Error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Failed to fetch users";

    return res.status(500).json({
      success: false,
      error: message,
    });
  }
});

// =====================================================
// CUSTOM PAGE
// =====================================================

app.get("/fariya", (_req, res) => {
  return res.send(`
    <div style="
      text-align:center;
      padding:80px 20px;
      font-family:Arial;
      background:#fff0f5;
      color:#9b4165;
    ">
      <h1>💖 Dear Fariya 💖</h1>
      <h2>You are truly special!</h2>
      <p style="font-size:18px;">
        Your smile makes everything brighter,
        and your presence makes every moment beautiful.
      </p>
      <h2>Stay Happy, Keep Smiling! 🌸</h2>
      <p>With lots of love ❤️</p>
    </div>
  `);
});

// =====================================================
// WHOLESALER + AFFILIATE + MANAGER
// =====================================================

app.use("/api/wholesalers", wholesalerRoutes);
app.use("/api/affiliates", affiliateRoutes);
app.use("/api/managers", managerRoutes);

// =====================================================
// CATEGORY REQUEST LOGGER
// =====================================================

app.use("/api/categories", (req, _res, next) => {
  console.log(
    "📦 CATEGORY REQUEST:",
    req.method,
    req.originalUrl,
  );

  next();
});

app.use("/api/categories", categoryRoutes);

// =====================================================
// SUPPORT + UPLOAD
// =====================================================

app.use("/api/support", supportRoutes);
app.use("/api/uploads", uploadRoutes);

// =====================================================
// 404 HANDLER
// Keep after all routes
// =====================================================

app.use((req, res) => {
  console.log(
    "❌ ROUTE NOT FOUND:",
    req.method,
    req.originalUrl,
  );

  return res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// =====================================================
// GLOBAL ERROR HANDLER
// Keep last
// =====================================================

app.use(
  (
    error: unknown,
    _req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    console.error("Global Error:", error);

    if (res.headersSent) {
      return next(error);
    }

    const status =
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      typeof error.status === "number" &&
      Number.isInteger(error.status) &&
      error.status >= 400 &&
      error.status <= 599
        ? error.status
        : 500;

    const message =
      status < 500 && error instanceof Error
        ? error.message
        : "Internal server error";

    return res.status(status).json({
      success: false,
      error: message,
    });
  },
);

export default app;