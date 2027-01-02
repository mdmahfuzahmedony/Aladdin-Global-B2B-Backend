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

import * as addresses from "../controllers/address.controller";

const router = Router();

const customerOnly = [requireAuth, requireRole("CUSTOMER")];

// ============================================================
// CUSTOMER LOCATION
// ============================================================

// Get logged-in customer's saved location
router.get("/location", customerOnly, getMyCustomerLocation);

// Create / update logged-in customer's location
router.put("/location", customerOnly, updateMyCustomerLocation);

// Dismiss location reminder
router.patch("/location/reminder/dismiss", customerOnly, dismissLocationReminder);

// ============================================================
// CUSTOMER ADDRESSES (multiple)
// ============================================================

router.get("/addresses", customerOnly, addresses.listAddresses);
router.post("/addresses", customerOnly, addresses.createAddress);
router.put("/addresses/:addressId", customerOnly, addresses.updateAddress);
router.patch("/addresses/:addressId", customerOnly, addresses.updateAddress);
router.patch("/addresses/:addressId/default", customerOnly, addresses.setDefaultAddress);
router.delete("/addresses/:addressId", customerOnly, addresses.deleteAddress);

// ============================================================
// CUSTOMER COUPONS
// ============================================================

// Get all coupons with logged-in customer's usage count
router.get("/coupons/my", customerOnly, getMyCustomerCoupons);

export default router;