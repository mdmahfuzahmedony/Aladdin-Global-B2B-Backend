
import { Request, Response } from "express";
import { Prisma } from "@prisma/client";


import { prisma } from "../../config/prisma";
import { AuthRequest } from "../../middleware/auth-middleware";
import { createActivity } from "../../services/activity-service";

// =====================================================
// HELPERS
// =====================================================

// Check banner status and schedule
const isLiveBanner = (
  banner: {
    status: string;
    startDate: Date | null;
    endDate: Date | null;
  },
  now: Date,
): boolean => {
  const isActive = banner.status === "ACTIVE";
  const isStarted = !banner.startDate || banner.startDate <= now;
  const isNotExpired = !banner.endDate || banner.endDate >= now;

  return isActive && isStarted && isNotExpired;
};

// Clean optional image URL
const cleanOptionalUrl = (value: unknown): string | null => {
  if (value === undefined || value === null) return null;

  const cleaned = String(value).trim();
  return cleaned || null;
};

// Get next serial for a placement
const getNextSortOrder = async (
  tx: Prisma.TransactionClient,
  placementKey: string,
): Promise<number> => {
  const lastBanner = await tx.banner.findFirst({
    where: {
      placementKey,
    },
    orderBy: {
      sortOrder: "desc",
    },
    select: {
      sortOrder: true,
    },
  });

  return (lastBanner?.sortOrder ?? 0) + 1;
};

// =====================================================
// GET ALL BANNERS (ADMIN)
// =====================================================

export const getBanners = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const banners = await prisma.banner.findMany({
      include: {
        placement: true,
      },
      orderBy: [
        { placementKey: "asc" },
        { sortOrder: "asc" },
        { createdAt: "desc" },
      ],
    });

    return res.status(200).json({
      success: true,
      data: banners,
    });
  } catch (error: any) {
    console.error("GET BANNERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch banners",
      error: error?.message,
    });
  }
};

// =====================================================
// GET BANNER BY ID
// =====================================================

export const getBannerById = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const id = String(req.params.id);

    const banner = await prisma.banner.findUnique({
      where: { id },
      include: {
        placement: true,
      },
    });

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Banner not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: banner,
    });
  } catch (error: any) {
    console.error("GET BANNER BY ID ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch banner",
      error: error?.message,
    });
  }
};

// =====================================================
// CREATE BANNER
// =====================================================

export const createBanner = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const {
      name,
      image,
      mobileImage,
      link,
      placementKey,
      status,
      startDate,
      endDate,
      sortOrder,
    } = req.body;

    // VALIDATION
    if (
      !name ||
      !String(name).trim() ||
      !image ||
      !String(image).trim() ||
      !placementKey
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, image and placement are required",
      });
    }

    // CHECK PLACEMENT
    const placement = await prisma.bannerPlacementConfig.findUnique({
      where: {
        key: String(placementKey),
      },
    });

    if (!placement) {
      return res.status(400).json({
        success: false,
        message: "Invalid banner placement",
      });
    }

    // VALIDATE CUSTOM SERIAL
    if (
      sortOrder !== undefined &&
      (!Number.isInteger(Number(sortOrder)) || Number(sortOrder) < 1)
    ) {
      return res.status(400).json({
        success: false,
        message: "Sort order must be a positive integer",
      });
    }

    // CREATE BANNER
    const banner = await prisma.$transaction(async (tx) => {
      const nextSortOrder =
        sortOrder !== undefined
          ? Number(sortOrder)
          : await getNextSortOrder(tx, String(placementKey));

      return tx.banner.create({
        data: {
          name: String(name).trim(),
          image: String(image).trim(),
          mobileImage: cleanOptionalUrl(mobileImage),
          link: link ? String(link).trim() : "",
          placementKey: String(placementKey),
          status: status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
          startDate: startDate ? new Date(startDate) : null,
          endDate: endDate ? new Date(endDate) : null,
          sortOrder: nextSortOrder,
        },
        include: {
          placement: true,
        },
      });
    });

    // ACTIVITY LOG
    await createActivity({
      userId: req.user?.id,
      action: "CREATE",
      title: "Added new banner",
      description: `Banner "${banner.name}" was added`,
      entityId: banner.id,
      entityType: "BANNER",
    });

    return res.status(201).json({
      success: true,
      message: "Banner created successfully",
      data: banner,
    });
  } catch (error: any) {
    console.error("CREATE BANNER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create banner",
      error: error?.message,
    });
  }
};

// =====================================================
// UPDATE BANNER
// =====================================================

export const updateBanner = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const id = String(req.params.id);

    const {
      name,
      image,
      mobileImage,
      link,
      placementKey,
      status,
      startDate,
      endDate,
      sortOrder,
    } = req.body;

    // VALIDATE CUSTOM SERIAL
    if (
      sortOrder !== undefined &&
      (!Number.isInteger(Number(sortOrder)) || Number(sortOrder) < 1)
    ) {
      return res.status(400).json({
        success: false,
        message: "Sort order must be a positive integer",
      });
    }

    // UPDATE BANNER TRANSACTION
    const banner = await prisma.$transaction(async (tx) => {
      const existingBanner = await tx.banner.findUnique({
        where: { id },
      });

      if (!existingBanner) {
        throw new Error("Banner not found");
      }

      const targetPlacement =
        placementKey !== undefined
          ? String(placementKey)
          : existingBanner.placementKey;

      // CHECK PLACEMENT
      if (placementKey !== undefined) {
        const placement = await tx.bannerPlacementConfig.findUnique({
          where: {
            key: targetPlacement,
          },
        });

        if (!placement) {
          throw new Error("Invalid banner placement");
        }
      }

      const updateData: any = {};

      if (name !== undefined) {
        updateData.name = String(name).trim();
      }

      if (image !== undefined) {
        updateData.image = String(image).trim();
      }

      if (mobileImage !== undefined) {
        updateData.mobileImage = cleanOptionalUrl(mobileImage);
      }

      if (link !== undefined) {
        updateData.link = String(link).trim();
      }

      if (status !== undefined) {
        updateData.status =
          status === "INACTIVE" ? "INACTIVE" : "ACTIVE";
      }

      if (startDate !== undefined) {
        updateData.startDate = startDate
          ? new Date(startDate)
          : null;
      }

      if (endDate !== undefined) {
        updateData.endDate = endDate
          ? new Date(endDate)
          : null;
      }

      // PLACEMENT CHANGED
      if (targetPlacement !== existingBanner.placementKey) {
        updateData.placementKey = targetPlacement;

        // New placement gets the next available serial
        updateData.sortOrder =
          sortOrder !== undefined
            ? Number(sortOrder)
            : await getNextSortOrder(tx, targetPlacement);
      } else if (sortOrder !== undefined) {
        updateData.sortOrder = Number(sortOrder);
      }

      return tx.banner.update({
        where: { id },
        data: updateData,
        include: {
          placement: true,
        },
      });
    });

    // ACTIVITY LOG
    await createActivity({
      userId: req.user?.id,
      action: "UPDATE",
      title: "Updated banner",
      description: `Banner "${banner.name}" was updated`,
      entityId: banner.id,
      entityType: "BANNER",
    });

    return res.status(200).json({
      success: true,
      message: "Banner updated successfully",
      data: banner,
    });
  } catch (error: any) {
    console.error("UPDATE BANNER ERROR:", error);

    if (error?.message === "Banner not found") {
      return res.status(404).json({
        success: false,
        message: "Banner not found",
      });
    }

    if (error?.message === "Invalid banner placement") {
      return res.status(400).json({
        success: false,
        message: "Invalid banner placement",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update banner",
      error: error?.message,
    });
  }
};

// =====================================================
// DELETE BANNER
// =====================================================

export const deleteBanner = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const id = String(req.params.id);

    const banner = await prisma.banner.findUnique({
      where: { id },
    });

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Banner not found",
      });
    }

    await prisma.banner.delete({
      where: { id },
    });

    // ACTIVITY LOG
    await createActivity({
      userId: req.user?.id,
      action: "DELETE",
      title: "Deleted banner",
      description: `Banner "${banner.name}" was deleted`,
      entityId: banner.id,
      entityType: "BANNER",
    });

    return res.status(200).json({
      success: true,
      message: "Banner deleted successfully",
    });
  } catch (error: any) {
    console.error("DELETE BANNER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete banner",
      error: error?.message,
    });
  }
};

// =====================================================
// GET PUBLIC TOP BANNERS
// =====================================================

export const getPublicTopBanner = async (
  req: Request,
  res: Response,
) => {
  try {
    const now = new Date();

    const allTopBanners = await prisma.banner.findMany({
      where: {
        placementKey: "TOP_BANNER",
      },
      include: {
        placement: true,
      },
      orderBy: [
        { sortOrder: "asc" },
        { createdAt: "desc" },
      ],
    });

    const banners = allTopBanners.filter((banner) =>
      isLiveBanner(banner, now),
    );

    return res.status(200).json({
      success: true,
      total: allTopBanners.length,
      count: banners.length,
      banners,
    });
  } catch (error: any) {
    console.error("GET PUBLIC TOP BANNERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Top banner load করতে সমস্যা হয়েছে",
      error: error?.message,
    });
  }
};

// =====================================================
// GET PUBLIC HOMEPAGE HERO BANNERS
// =====================================================

export const getPublicHomepageHero = async (
  req: Request,
  res: Response,
) => {
  try {
    const now = new Date();

    const allHeroBanners = await prisma.banner.findMany({
      where: {
        placementKey: "HOMEPAGE_HERO",
        status: "ACTIVE",
      },
      include: {
        placement: true,
      },
      orderBy: [
        { sortOrder: "asc" },
        { createdAt: "desc" },
      ],
    });

    const banners = allHeroBanners.filter((banner) =>
      isLiveBanner(banner, now),
    );

    return res.status(200).json({
      success: true,
      count: banners.length,
      banners,
    });
  } catch (error: any) {
    console.error("GET PUBLIC HOMEPAGE HERO ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Homepage hero banner load করতে সমস্যা হয়েছে",
      error: error?.message,
    });
  }
};

// =====================================================
// GET PUBLIC BANNERS BY PLACEMENT
// =====================================================

export const getPublicBannersByPlacement = async (
  req: Request,
  res: Response,
) => {
  try {
    const placement = String(req.params.placement ?? "")
      .trim()
      .toUpperCase()
      .replace(/-/g, "_")
      .replace(/\s+/g, "_");

    const allowedPlacements = [
      "FLASH_SALE",
      "NEW_ARRIVALS",
      "BEST_SELLERS",
      "FEATURED_PRODUCTS",
      "TOP_RATED_PRODUCTS",
    ];

    if (!allowedPlacements.includes(placement)) {
      return res.status(400).json({
        success: false,
        message: "Invalid banner placement",
        receivedPlacement: placement,
      });
    }

    const now = new Date();

    const allMatching = await prisma.banner.findMany({
      where: {
        placementKey: placement,
        status: "ACTIVE",
      },
      include: {
        placement: true,
      },
      orderBy: [
        { sortOrder: "asc" },
        { createdAt: "desc" },
      ],
    });

    const banners = allMatching.filter((banner) =>
      isLiveBanner(banner, now),
    );

    return res.status(200).json({
      success: true,
      requestedPlacement: placement,
      count: banners.length,
      banners,
    });
  } catch (error: any) {
    console.error("GET PUBLIC BANNERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch banners",
      error: error?.message,
    });
  }
};
