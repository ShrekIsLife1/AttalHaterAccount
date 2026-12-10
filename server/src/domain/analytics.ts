import { ORDER_STATUSES, OrderStatus, PaymentStatus } from "./orderStateMachine.js";

export interface AnalyticsOrderItemInput {
  productId: number;
  productName: string;
  quantity: number;
  unitPriceAtOrder: number;
}

export interface AnalyticsOrderInput {
  id: number;
  status: string;
  paymentStatus: string;
  totalMinor: number;
  createdAt: Date;
  items: AnalyticsOrderItemInput[];
}

export interface TopProductSummary {
  productId: number;
  name: string;
  unitsSold: number;
  revenueMinor: number;
}

export interface DailySummaryItem {
  date: string;
  orderCount: number;
  netRevenueMinor: number;
}

export interface AnalyticsSummary {
  totalOrders: number;
  completedOrders: number;
  cancelledOrRejectedOrders: number;
  netRevenueMinor: number;
  grossActiveRevenueMinor: number;
  statusBreakdown: Record<OrderStatus, number>;
  paymentBreakdown: Record<PaymentStatus, number>;
  topProducts: TopProductSummary[];
  dailySummary: DailySummaryItem[];
}

/** Parses strict YYYY-MM-DD calendar date into UTC start/end Date, or null if invalid. */
export function parseIsoDateBoundary(raw: string, endOfDay: boolean): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const [y, m, d] = raw.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, endOfDay ? 23 : 0, endOfDay ? 59 : 0, endOfDay ? 59 : 0, endOfDay ? 999 : 0));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return null;
  }
  return dt;
}

/** Pure aggregation of order & sales analytics in integer minor units (satang). */
export function computeAnalyticsSummary(orders: AnalyticsOrderInput[]): AnalyticsSummary {
  const statusBreakdown = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0])) as Record<OrderStatus, number>;
  const paymentBreakdown: Record<PaymentStatus, number> = { UNPAID: 0, PAID: 0, FAILED: 0 };

  let completedOrders = 0;
  let cancelledOrRejectedOrders = 0;
  let netRevenueMinor = 0;
  let grossActiveRevenueMinor = 0;

  const productMap = new Map<number, TopProductSummary>();
  const dailyMap = new Map<string, DailySummaryItem>();

  for (const order of orders) {
    if (order.status in statusBreakdown) {
      statusBreakdown[order.status as OrderStatus] += 1;
    }
    if (order.paymentStatus in paymentBreakdown) {
      paymentBreakdown[order.paymentStatus as PaymentStatus] += 1;
    }

    const isCancelledOrRejected = order.status === "CANCELLED" || order.status === "REJECTED";
    if (order.status === "COMPLETED") completedOrders += 1;
    if (isCancelledOrRejected) cancelledOrRejectedOrders += 1;

    const dateKey = order.createdAt.toISOString().slice(0, 10);
    const dayEntry = dailyMap.get(dateKey) || { date: dateKey, orderCount: 0, netRevenueMinor: 0 };
    dayEntry.orderCount += 1;

    if (!isCancelledOrRejected) {
      grossActiveRevenueMinor += order.totalMinor;
      if (order.paymentStatus === "PAID") {
        netRevenueMinor += order.totalMinor;
        dayEntry.netRevenueMinor += order.totalMinor;
      }

      for (const item of order.items) {
        const existing = productMap.get(item.productId) || {
          productId: item.productId,
          name: item.productName,
          unitsSold: 0,
          revenueMinor: 0,
        };
        existing.unitsSold += item.quantity;
        existing.revenueMinor += item.quantity * item.unitPriceAtOrder;
        productMap.set(item.productId, existing);
      }
    }

    dailyMap.set(dateKey, dayEntry);
  }

  const topProducts = Array.from(productMap.values())
    .sort((a, b) => b.unitsSold - a.unitsSold || b.revenueMinor - a.revenueMinor || a.productId - b.productId)
    .slice(0, 5);

  const dailySummary = Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date));

  return {
    totalOrders: orders.length,
    completedOrders,
    cancelledOrRejectedOrders,
    netRevenueMinor,
    grossActiveRevenueMinor,
    statusBreakdown,
    paymentBreakdown,
    topProducts,
    dailySummary,
  };
}
