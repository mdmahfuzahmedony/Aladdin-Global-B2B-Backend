import { Router } from "express";
import {
  getVendorOrderDetails,
  getVendorOrders,
  updateVendorOrderStatus,
  deleteVendorOrder,
  bulkDeleteVendorOrders,
} from "../../controllers/vendor/vendor-order-controller";

import { requireAuth } from "../../middleware/auth-middleware";
import { downloadVendorOrderInvoice } from "../../controllers/vendor/vendor-invoice-controller";

const router = Router();

// Vendor order list
router.get("/", requireAuth, getVendorOrders);

// Bulk delete — অবশ্যই /:orderId-এর আগে
router.delete("/bulk", requireAuth, bulkDeleteVendorOrders);

// Invoice PDF — অবশ্যই /:orderId-এর আগে
router.get("/:orderId/invoice", requireAuth, downloadVendorOrderInvoice);

// Single order details
router.get("/:orderId", requireAuth, getVendorOrderDetails);

// Update order status
router.patch("/:orderId/status", requireAuth, updateVendorOrderStatus);

// Delete a single order
router.delete("/:orderId", requireAuth, deleteVendorOrder);

export default router;