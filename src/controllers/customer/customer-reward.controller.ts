import { Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AuthRequest } from "../../middleware/auth-middleware";

export const POINT_EARN_RATE_TK = 100; // 100 TK product purchase = 1 point
export const POINT_VALUE_TK = 1; // 1 point = 1 TK discount

/**
 * Calculate available (earned - used) reward points per vendor for a customer.
 * Cancelled orders are excluded automatically (so cancelled orders refund used points and revoke earned points).
 */
export async function getVendorAvailablePointsMap(
  client: Prisma.TransactionClient | typeof prisma,
  customerId: string
): Promise<Map<string, { earnedPoints: number; usedPoints: number; availablePoints: number }>> {
  const vendorOrders = await client.vendorOrder.findMany({
    where: {
      customerId,
      status: { notIn: ["CANCELLED"] },
    },
    select: {
      vendorId: true,
      subtotal: true,
      pointsUsed: true,
      pointsDiscount: true,
    },
  });

  const map = new Map<
    string,
    { earnedPoints: number; usedPoints: number; availablePoints: number }
  >();

  for (const vo of vendorOrders) {
    const subtotal = Number(vo.subtotal || 0);
    const pointsDiscount = Number(vo.pointsDiscount || 0);
    const netSpend = Math.max(0, subtotal - pointsDiscount);
    const earned = Math.floor(netSpend / POINT_EARN_RATE_TK);
    const used = Math.max(0, Math.floor(Number(vo.pointsUsed || 0)));

    const current = map.get(vo.vendorId) ?? {
      earnedPoints: 0,
      usedPoints: 0,
      availablePoints: 0,
    };

    current.earnedPoints += earned;
    current.usedPoints += used;
    current.availablePoints = Math.max(0, current.earnedPoints - current.usedPoints);
    map.set(vo.vendorId, current);
  }

  return map;
}

/**
 * Normalize and cap a customer's requested points-to-redeem payload.
 */
export function parseRequestedPointsMap(input: unknown): Map<string, number> {
  const result = new Map<string, number>();
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return result;
  }

  for (const [vendorId, rawPoints] of Object.entries(input as Record<string, unknown>)) {
    const cleanVendorId = String(vendorId || "").trim();
    const num = Math.floor(Number(rawPoints));
    if (cleanVendorId && Number.isFinite(num) && num > 0) {
      result.set(cleanVendorId, num);
    }
  }

  return result;
}

/**
 * Award points for an order (1 point per 100 TK product value paid)
 */
export async function awardPointsForOrder(
  tx: Prisma.TransactionClient,
  params: {
    customerId: string;
    customerOrderId: string;
    subtotal: number | Prisma.Decimal;
  }
) {
  const { customerId, customerOrderId, subtotal } = params;
  const numSubtotal = Number(subtotal);
  const earnedPoints = Math.floor(numSubtotal / POINT_EARN_RATE_TK);

  if (earnedPoints <= 0) return 0;

  // Check if points were already awarded for this order
  const existingTx = await tx.rewardPointTransaction.findUnique({
    where: { customerOrderId },
  });

  if (existingTx) return existingTx.points;

  // Upsert CustomerReward
  await tx.customerReward.upsert({
    where: { customerId },
    create: {
      customerId,
      points: earnedPoints,
    },
    update: {
      points: { increment: earnedPoints },
    },
  });

  // Record transaction
  await tx.rewardPointTransaction.create({
    data: {
      customerId,
      customerOrderId,
      points: earnedPoints,
      amount: new Prisma.Decimal(numSubtotal.toFixed(2)),
    },
  });

  return earnedPoints;
}

/**
 * GET /api/customer/rewards/me
 * Fetch logged-in customer's reward points, store breakdown (earned - redeemed), and history
 */
export async function getMyRewardPoints(req: AuthRequest, res: Response) {
  try {
    const customerId = req.user?.id;

    if (!customerId) {
      return res.status(401).json({
        success: false,
        message: "অনুগ্রহ করে লগইন করুন।",
      });
    }

    // Query all non-cancelled vendor orders for this customer to calculate store-wise points
    const vendorOrders = await prisma.vendorOrder.findMany({
      where: {
        customerId,
        status: { notIn: ["CANCELLED"] },
      },
      include: {
        vendor: {
          select: {
            id: true,
            storeName: true,
            settings: {
              select: {
                logoUrl: true,
              },
            },
          },
        },
        customerOrder: {
          select: {
            orderNumber: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const storeMap = new Map<
      string,
      {
        vendorId: string;
        storeName: string;
        logoUrl: string | null;
        totalPurchased: number;
        earnedPoints: number;
        usedPoints: number;
        points: number;
        pointsWorthTk: number;
        ordersCount: number;
      }
    >();

    const transactions: Array<{
      id: string;
      vendorId: string;
      storeName: string;
      orderNumber: string;
      amount: number;
      points: number;
      type: "EARN" | "REDEEM";
      createdAt: Date;
      status: string;
    }> = [];

    for (const vo of vendorOrders) {
      const vId = vo.vendorId;
      const subtotal = Number(vo.subtotal || 0);
      const pointsDiscount = Number(vo.pointsDiscount || 0);
      const netSpend = Math.max(0, subtotal - pointsDiscount);
      const earned = Math.floor(netSpend / POINT_EARN_RATE_TK);
      const used = Math.max(0, Math.floor(Number(vo.pointsUsed || 0)));
      const storeName = vo.vendor?.storeName || "Vendor Store";
      const logoUrl = vo.vendor?.settings?.logoUrl || null;
      const orderNumber = vo.customerOrder?.orderNumber || vo.orderNumber;

      const existing = storeMap.get(vId) || {
        vendorId: vId,
        storeName,
        logoUrl,
        totalPurchased: 0,
        earnedPoints: 0,
        usedPoints: 0,
        points: 0,
        pointsWorthTk: 0,
        ordersCount: 0,
      };

      existing.totalPurchased += subtotal;
      existing.earnedPoints += earned;
      existing.usedPoints += used;
      existing.points = Math.max(0, existing.earnedPoints - existing.usedPoints);
      existing.pointsWorthTk = existing.points * POINT_VALUE_TK;
      existing.ordersCount += 1;
      storeMap.set(vId, existing);

      if (used > 0) {
        transactions.push({
          id: `${vo.id}-redeem`,
          vendorId: vId,
          storeName,
          orderNumber,
          amount: pointsDiscount,
          points: -used,
          type: "REDEEM",
          createdAt: vo.createdAt,
          status: vo.status,
        });
      }

      if (earned > 0) {
        transactions.push({
          id: vo.id,
          vendorId: vId,
          storeName,
          orderNumber,
          amount: netSpend,
          points: earned,
          type: "EARN",
          createdAt: vo.createdAt,
          status: vo.status,
        });
      }
    }

    const stores = Array.from(storeMap.values()).filter(
      (s) => s.points > 0 || s.usedPoints > 0
    );
    const totalPoints = stores.reduce((sum, s) => sum + s.points, 0);

    // Sync net available points with customerReward
    await prisma.customerReward.upsert({
      where: { customerId },
      create: { customerId, points: totalPoints },
      update: { points: totalPoints },
    });

    return res.status(200).json({
      success: true,
      data: {
        points: totalPoints,
        pointRate: POINT_EARN_RATE_TK,
        pointValueInTk: POINT_VALUE_TK,
        pointsWorthTk: totalPoints * POINT_VALUE_TK,
        stores,
        transactions,
      },
    });
  } catch (error) {
    console.error("GET MY REWARD POINTS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "রিওয়ার্ড পয়েন্ট লোড করা যায়নি।",
    });
  }
}
