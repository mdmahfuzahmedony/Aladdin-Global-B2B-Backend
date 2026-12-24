
import { Response } from "express";
import { prisma } from "../../config/prisma";
import { AuthRequest } from "../../middleware/auth-middleware";

// PUT /api/banners/reorder
// body: { ids: ["id1", "id2", ...] }

export const reorderBanners = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { ids } = req.body;

    if (
      !Array.isArray(ids) ||
      ids.length === 0 ||
      !ids.every((id) => typeof id === "string" && id.trim()) ||
      new Set(ids).size !== ids.length
    ) {
      res.status(400).json({
        success: false,
        message: "Valid unique banner ids are required",
      });
      return;
    }

    await prisma.$transaction(async (tx) => {
      const existingBanners = await tx.banner.findMany({
        where: {
          id: { in: ids },
        },
        select: {
          id: true,
          placement: true,
        },
      });

      if (existingBanners.length !== ids.length) {
        throw new Error("Some banners were not found");
      }

      const placements = new Set(
        existingBanners.map((banner) => banner.placement)
      );

      if (placements.size !== 1) {
        throw new Error(
          "All banners must belong to the same placement"
        );
      }

      for (let index = 0; index < ids.length; index++) {
        await tx.banner.update({
          where: { id: ids[index] },
          data: {
            sortOrder: index + 1,
          },
        });
      }
    });

    res.status(200).json({
      success: true,
      message: "Banner order saved successfully",
    });
  } catch (error) {
    console.error("REORDER BANNERS ERROR:", error);

    res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to save banner order",
    });
  }
};
