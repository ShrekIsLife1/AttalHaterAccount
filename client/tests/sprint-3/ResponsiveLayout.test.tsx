import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";
import { Catalog } from "../../src/components/Catalog.js";
import { OperatorOrders } from "../../src/components/OperatorOrders.js";
import { OperatorAnalytics } from "../../src/components/OperatorAnalytics.js";
import * as api from "../../src/api.js";

describe("D2-14: F-12 Responsive Layout Verification (AC-48 / TEST-61 / NFR-06)", () => {
  const sampleProducts: api.Product[] = [
    {
      id: 1,
      name: "Responsive Hoodie",
      description: "Check wrapping",
      priceMinor: 50000,
      stockQuantity: 10,
      isActive: true,
    },
  ];

  const sampleOrders: api.Order[] = [
    {
      id: 10,
      customerId: 1,
      status: "PLACED",
      paymentStatus: "UNPAID",
      totalMinor: 50000,
      createdAt: "2026-12-10T08:00:00Z",
      items: [{ id: 1, orderId: 10, productId: 1, quantity: 1, unitPriceAtOrder: 50000 }],
    },
  ];

  const sampleSummary: api.AnalyticsSummary = {
    totalOrders: 1,
    completedOrders: 1,
    cancelledOrRejectedOrders: 0,
    netRevenueMinor: 50000,
    grossActiveRevenueMinor: 50000,
    statusBreakdown: {
      PLACED: 0,
      ACCEPTED: 0,
      PREPARING: 0,
      READY: 0,
      COMPLETED: 1,
      REJECTED: 0,
      CANCELLED: 0,
    },
    paymentBreakdown: { UNPAID: 0, PAID: 1, FAILED: 0 },
    topProducts: [{ productId: 1, name: "Responsive Hoodie", unitsSold: 1, revenueMinor: 50000 }],
    dailySummary: [{ date: "2026-12-10", orderCount: 1, netRevenueMinor: 50000 }],
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(api, "getProducts").mockResolvedValue(sampleProducts);
    vi.spyOn(api, "getOperatorOrders").mockResolvedValue(sampleOrders);
    vi.spyOn(api, "getOperatorAnalytics").mockResolvedValue(sampleSummary);
  });

  it.each([375, 768, 1920])(
    "[TEST-61][AC-48] renders key Customer & Operator views with responsive containers at %dpx width",
    async (width) => {
      Object.defineProperty(window, "innerWidth", {
        writable: true,
        configurable: true,
        value: width,
      });
      window.dispatchEvent(new Event("resize"));

      const catRender = render(
        <Catalog onAddToCart={vi.fn()} cartItemCount={0} onGoToCheckout={vi.fn()} />
      );
      const grid = await screen.findByTestId("product-grid");
      expect(grid).toHaveClass("row");
      expect(catRender.container.querySelector(".col-12.col-md-6.col-lg-4")).not.toBeNull();
      catRender.unmount();

      const opsRender = render(<OperatorOrders />);
      await screen.findByTestId("order-row-10");
      expect(opsRender.container.querySelector(".table-responsive")).not.toBeNull();
      opsRender.unmount();

      const anaRender = render(<OperatorAnalytics />);
      await screen.findByTestId("kpi-net-revenue");
      expect(anaRender.container.querySelector(".table-responsive")).not.toBeNull();
      anaRender.unmount();
    }
  );
});
