import { Router, Request, Response } from "express";
import { getPrisma } from "../prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { computeAnalyticsSummary, parseIsoDateBoundary } from "../domain/analytics.js";

export const operatorAnalyticsRouter = Router();
const prisma = getPrisma();

operatorAnalyticsRouter.use(requireAuth, requireRole("OPERATOR"));

/**
 * GET /api/operator/analytics?from=YYYY-MM-DD&to=YYYY-MM-DD
 * Returns operator order & sales metrics in minor units (satang).
 * F-10 / AC-39..AC-42
 */
operatorAnalyticsRouter.get("/", async (req: Request, res: Response) => {
  try {
    const rawFrom = typeof req.query.from === "string" && req.query.from.trim() ? req.query.from.trim() : undefined;
    const rawTo = typeof req.query.to === "string" && req.query.to.trim() ? req.query.to.trim() : undefined;

    let fromDate: Date | undefined;
    let toDate: Date | undefined;

    if (rawFrom) {
      const parsed = parseIsoDateBoundary(rawFrom, false);
      if (!parsed) {
        return res.status(400).json({ error: "Invalid 'from' date; expected YYYY-MM-DD" });
      }
      fromDate = parsed;
    }

    if (rawTo) {
      const parsed = parseIsoDateBoundary(rawTo, true);
      if (!parsed) {
        return res.status(400).json({ error: "Invalid 'to' date; expected YYYY-MM-DD" });
      }
      toDate = parsed;
    }

    if (fromDate && toDate && fromDate > toDate) {
      return res.status(400).json({ error: "Invalid date range: 'from' must be on or before 'to'" });
    }

    const where: any = {};
    if (fromDate || toDate) {
      where.createdAt = {};
      if (fromDate) where.createdAt.gte = fromDate;
      if (toDate) where.createdAt.lte = toDate;
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: { select: { name: true } },
          },
        },
      },
    });

    const summary = computeAnalyticsSummary(
      orders.map((o) => ({
        id: o.id,
        status: o.status,
        paymentStatus: o.paymentStatus,
        totalMinor: o.totalMinor,
        createdAt: o.createdAt,
        items: o.items.map((it) => ({
          productId: it.productId,
          productName: it.product?.name || `Product #${it.productId}`,
          quantity: it.quantity,
          unitPriceAtOrder: it.unitPriceAtOrder,
        })),
      }))
    );

    return res.status(200).json({ summary });
  } catch (err: any) {
    console.error("[GET /api/operator/analytics] Error:", err);
    return res.status(500).json({ error: "Failed to compute analytics" });
  }
});
