import { describe, it, expect } from "vitest";
import { computeAnalyticsSummary, type AnalyticsOrderInput } from "../../src/domain/analytics.js";

describe("D2-13: Pure Analytics Aggregation (F-10 / BR-14)", () => {
  it("[TEST-52][TEST-53] computes netRevenueMinor (PAID active only), grossActiveRevenueMinor, breakdowns, topProducts, and dailySummary", () => {
    // Worked example:
    // Order 1: COMPLETED + PAID, 2 x Hoodie (50000) = 100000 satang (2026-12-09)
    // Order 2: ACCEPTED + UNPAID, 1 x Mug (15000) = 15000 satang (2026-12-10)
    // Order 3: CANCELLED + UNPAID, 5 x Hoodie (50000) = 250000 satang (excluded from revenue & topProducts)
    // Order 4: REJECTED + UNPAID, 3 x Mug (15000) = 45000 satang (excluded from revenue & topProducts)
    // Expected: totalOrders=4, completedOrders=1, cancelledOrRejectedOrders=2
    //           netRevenueMinor=100000, grossActiveRevenueMinor=115000
    //           topProducts: Hoodie (2 units, 100000), Mug (1 unit, 15000)
    const orders: AnalyticsOrderInput[] = [
      {
        id: 1,
        status: "COMPLETED",
        paymentStatus: "PAID",
        totalMinor: 100000,
        createdAt: new Date("2026-12-09T10:00:00.000Z"),
        items: [{ productId: 1, productName: "Hoodie", quantity: 2, unitPriceAtOrder: 50000 }],
      },
      {
        id: 2,
        status: "ACCEPTED",
        paymentStatus: "UNPAID",
        totalMinor: 15000,
        createdAt: new Date("2026-12-10T08:00:00.000Z"),
        items: [{ productId: 2, productName: "Mug", quantity: 1, unitPriceAtOrder: 15000 }],
      },
      {
        id: 3,
        status: "CANCELLED",
        paymentStatus: "UNPAID",
        totalMinor: 250000,
        createdAt: new Date("2026-12-10T09:00:00.000Z"),
        items: [{ productId: 1, productName: "Hoodie", quantity: 5, unitPriceAtOrder: 50000 }],
      },
      {
        id: 4,
        status: "REJECTED",
        paymentStatus: "UNPAID",
        totalMinor: 45000,
        createdAt: new Date("2026-12-10T10:00:00.000Z"),
        items: [{ productId: 2, productName: "Mug", quantity: 3, unitPriceAtOrder: 15000 }],
      },
    ];

    const summary = computeAnalyticsSummary(orders);
    expect(summary.totalOrders).toBe(4);
    expect(summary.completedOrders).toBe(1);
    expect(summary.cancelledOrRejectedOrders).toBe(2);
    expect(summary.netRevenueMinor).toBe(100000);
    expect(summary.grossActiveRevenueMinor).toBe(115000);
    expect(summary.statusBreakdown).toEqual({
      PLACED: 0,
      ACCEPTED: 1,
      PREPARING: 0,
      READY: 0,
      COMPLETED: 1,
      REJECTED: 1,
      CANCELLED: 1,
    });
    expect(summary.paymentBreakdown).toEqual({ UNPAID: 3, PAID: 1, FAILED: 0 });
    expect(summary.topProducts).toEqual([
      { productId: 1, name: "Hoodie", unitsSold: 2, revenueMinor: 100000 },
      { productId: 2, name: "Mug", unitsSold: 1, revenueMinor: 15000 },
    ]);
    expect(summary.dailySummary).toEqual([
      { date: "2026-12-09", orderCount: 1, netRevenueMinor: 100000 },
      { date: "2026-12-10", orderCount: 3, netRevenueMinor: 0 },
    ]);
  });
});
