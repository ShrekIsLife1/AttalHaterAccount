import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import { OperatorAnalytics } from "../../src/components/OperatorAnalytics.js";
import * as api from "../../src/api.js";

describe("D2-13: OperatorAnalytics UI (F-10 / AC-43 / TEST-56)", () => {
  const sampleSummary: api.AnalyticsSummary = {
    totalOrders: 12,
    completedOrders: 5,
    cancelledOrRejectedOrders: 2,
    netRevenueMinor: 295000,
    grossActiveRevenueMinor: 410000,
    statusBreakdown: {
      PLACED: 1,
      ACCEPTED: 2,
      PREPARING: 1,
      READY: 1,
      COMPLETED: 5,
      REJECTED: 1,
      CANCELLED: 1,
    },
    paymentBreakdown: { UNPAID: 4, PAID: 7, FAILED: 1 },
    topProducts: [
      { productId: 1, name: "UniMerch Classic Hoodie", unitsSold: 6, revenueMinor: 354000 },
    ],
    dailySummary: [
      { date: "2026-12-10", orderCount: 12, netRevenueMinor: 295000 },
    ],
  };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("[TEST-56][AC-43] renders KPI cards with formatTHB, breakdowns, top products, and date filter", async () => {
    const spy = vi.spyOn(api, "getOperatorAnalytics").mockResolvedValue(sampleSummary);
    render(<OperatorAnalytics />);

    expect(await screen.findByTestId("kpi-net-revenue")).toHaveTextContent("฿2,950.00");
    expect(screen.getByTestId("kpi-completed-orders")).toHaveTextContent("5");
    expect(screen.getByTestId("kpi-total-orders")).toHaveTextContent("12");
    expect(screen.getByText("UniMerch Classic Hoodie")).toBeInTheDocument();

    fireEvent.change(screen.getByTestId("analytics-from-date"), { target: { value: "2026-12-01" } });
    fireEvent.change(screen.getByTestId("analytics-to-date"), { target: { value: "2026-12-10" } });
    fireEvent.click(screen.getByTestId("analytics-apply-filter"));

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith("2026-12-01", "2026-12-10");
    });
  });

  it("[TEST-56][AC-43] renders empty state when totalOrders is 0 and error banner on API failure", async () => {
    vi.spyOn(api, "getOperatorAnalytics")
      .mockResolvedValueOnce({
        ...sampleSummary,
        totalOrders: 0,
        completedOrders: 0,
        cancelledOrRejectedOrders: 0,
        netRevenueMinor: 0,
        grossActiveRevenueMinor: 0,
        topProducts: [],
        dailySummary: [],
      })
      .mockRejectedValueOnce(new Error("Invalid date range"));

    render(<OperatorAnalytics />);
    expect(await screen.findByTestId("analytics-empty")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("analytics-apply-filter"));
    expect(await screen.findByTestId("analytics-error")).toHaveTextContent("Invalid date range");
  });
});
