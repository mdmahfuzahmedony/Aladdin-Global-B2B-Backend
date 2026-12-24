import { Router } from "express";

import { requireAuth } from "../../middleware/auth-middleware";

import {
  createBanner,
  deleteBanner,
  getBannerById,
  getBanners,
  getPublicBannersByPlacement,
  getPublicHomepageHero,
  getPublicTopBanner,
  updateBanner,
} from "../../controllers/admin/banner-controller";
import { reorderBanners } from "../../controllers/admin/banner-reorder-controller";

const router = Router();

router.get("/", requireAuth, getBanners);

// Public
router.get("/public/top", getPublicTopBanner);
router.get("/public/homepage-hero", getPublicHomepageHero);
router.get("/public/:placement", getPublicBannersByPlacement);

// Admin
router.get("/:id", requireAuth, getBannerById);
router.post("/", requireAuth, createBanner);

// IMPORTANT: "/reorder" অবশ্যই "/:id"-এর আগে থাকবে
router.put("/reorder", requireAuth, reorderBanners);

router.put("/:id", requireAuth, updateBanner);
router.delete("/:id", requireAuth, deleteBanner);

export default router;