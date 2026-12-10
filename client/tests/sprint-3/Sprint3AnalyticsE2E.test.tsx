import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import App from "../../src/App.js";
import * as api from "../../src/api.js";

describe("D2-13: Sprint 3 Analytics Navigation & RBAC E2E (AC-42, AC-43 / TEST-55, TEST-56)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("[TEST-55][TEST-56] shows Sales Analytics tab only to OPERATOR and loads OperatorAnalytics", async () => {
    vi.spyOn(api, "getMe").mockResolvedValue({
      id: 4,
      email: "operator1@example.com",
      name: "Dave Operator",
      role: "OPERATOR",
    });
    vi.spyOn(api, "getOperatorOrders").mockResolvedValue([]);
    vi.spyOn(api, "getOperatorAnalytics").mockResolvedValue({
      totalOrders: 3,
      completedOrders: 2,
      cancelledOrRejectedOrders: 0,
      netRevenueMinor: 150000,
      grossActiveRevenueMinor: 150000,
      statusBreakdown: { PLACED: 0, ACCEPTED: 1, PREPARING: 0, READY: 0, COMPLETED: 2, REJECTED: 0, CANCELLED: 0 },
      paymentBreakdown: { UNPAID: 1, PAID: 2, FAILED: 0 },
      topProducts: [],
      dailySummary: [],
    });

    const { unmount } = render(<App />);
    await screen.findByTestId("operator-orders-view");
    const navBtn = await screen.findByTestId("nav-operator-analytics");
    fireEvent.click(navBtn);
    expect(await screen.findByTestId("kpi-net-revenue")).toHaveTextContent("฿1,500.00");
    unmount();

    vi.spyOn(api, "getMe").mockResolvedValue({
      id: 1,
      email: "customer1@example.com",
      name: "Alice Customer",
      role: "CUSTOMER",
    });
    vi.spyOn(api, "getProducts").mockResolvedValue([]);
    render(<App />);
    expect(await screen.findByTestId("nav-catalog")).toBeInTheDocument();
    expect(screen.queryByTestId("nav-operator-analytics")).not.toBeInTheDocument();
  });
});
