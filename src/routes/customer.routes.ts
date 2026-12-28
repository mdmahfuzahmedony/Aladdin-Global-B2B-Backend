import { Router } from "express";

import {
  requireAuth,
  requireRole,
} from "../middleware/auth-middleware";

import {
  getMyCustomerLocation,
  updateMyCustomerLocation,
  dismissLocationReminder,
  getMyCustomerCoupons,
} from "../controllers/customer.controller";

const router = Router();

// ============================================================
// CUSTOMER LOCATION
// ============================================================

// Get logged-in customer's saved location
router.get(
  "/location",
  requireAuth,
  requireRole("CUSTOMER"),
  getMyCustomerLocation
);

// Create / update logged-in customer's location
router.put(
  "/location",
  requireAuth,
  requireRole("CUSTOMER"),
  updateMyCustomerLocation
);

// Dismiss location reminder
router.patch(
  "/location/reminder/dismiss",
  requireAuth,
  requireRole("CUSTOMER"),
  dismissLocationReminder
);

// ============================================================
// CUSTOMER COUPONS
// ============================================================

// Get all coupons with logged-in customer's usage count
router.get(
  "/coupons/my",
  requireAuth,
  requireRole("CUSTOMER"),
  getMyCustomerCoupons
);

export default router;