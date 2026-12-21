
import { Router } from "express";
import {
  requireAuth,
  requireRole,
} from "../../middleware/auth-middleware";

import {
  cancelMyCustomerOrder,
  createCodOrder,
  createCustomerOrder,
  getMyCustomerOrderDetails,
  getMyCustomerOrders,
  validateCustomerCoupon,
  trackCustomerOrder,
} from "../../controllers/customer/customer-order.controller";

import { createPendingCheckout } from "../../controllers/payments/pending-checkout.controller";

const router = Router();

// Public tracking — login required নয়
router.get("/track/:trackingCode", trackCustomerOrder);

// Customer routes
router.post(
  "/cod",
  requireAuth,
  requireRole("CUSTOMER"),
  createCodOrder
);

router.post(
  "/checkout",
  requireAuth,
  requireRole("CUSTOMER"),
  createPendingCheckout
);

router.post(
  "/validate-coupon",
  requireAuth,
  requireRole("CUSTOMER"),
  validateCustomerCoupon
);

router.post(
  "/",
  requireAuth,
  requireRole("CUSTOMER"),
  createCustomerOrder
);

router.get(
  "/",
  requireAuth,
  requireRole("CUSTOMER"),
  getMyCustomerOrders
);

router.get(
  "/:orderId",
  requireAuth,
  requireRole("CUSTOMER"),
  getMyCustomerOrderDetails
);

router.patch(
  "/:orderId/cancel",
  requireAuth,
  requireRole("CUSTOMER"),
  cancelMyCustomerOrder
);

export default router;
