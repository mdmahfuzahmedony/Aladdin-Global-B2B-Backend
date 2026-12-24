import { Response } from "express";

import { prisma } from "../../config/prisma";
import { AuthRequest } from "../../middleware/auth-middleware";

// PUT /api/banners/reorder   body: { ids: ["id1", "id2", ...] }
export const reorderBanners = async (req: AuthRequest, res: Response) => {
  try {
    const { ids } = req.body;

    if (
      !Array.isArray(ids) ||
      ids.length === 0 ||
      !ids.every((id) => typeof id === "string")
    ) {
      return res.status(400).json({
        success: false,
        message: "Banner ids are required",
      });
    }

    await prisma.$transaction(
      ids.map((id: string, index: number) =>
        prisma.banner.updateMany({
          where: { id },
          data: { sortOrder: index + 1 },
        }),
      ),
    );

    return res.status(200).json({
      success: true,
      message: "Banner order saved",
    });
  } catch (error: any) {
    console.error("REORDER BANNERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save banner order",
    });
  }
};