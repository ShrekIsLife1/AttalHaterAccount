import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import { Catalog } from "../../src/components/Catalog.js";
import { OperatorOrders } from "../../src/components/OperatorOrders.js";
import * as api from "../../src/api.js";

describe("D2-14: F-11 Search & Filter UI (AC-46 / TEST-59)", () => {
  const sampleProducts: api.Product[] = [
    {
      id: 1,
      name: "UniMerch Classic Hoodie",
      description: "Heavyweight cotton",
      priceMinor: 79000,
      stockQuantity: 10,
      isActive: true,
    },
    {
      id: 2,
      name: "UniMerch Tote Bag",
      description: "Canvas bag",
      priceMinor: 25000,
      stockQuantity: 5,
      isActive: true,
    },
  ];

  const sampleOrders: api.Order[] = [
    {
      id: 101,
      customerId: 1,
      status: "READY",
      paymentStatus: "PAID",
      totalMinor: 79000,
      createdAt: "2026-12-10T08:00:00Z",
      items: [{ id: 1, orderId: 101, productId: 1, quantity: 1, unitPriceAtOrder: 79000 }],
    },
  ];

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("[TEST-59][AC-46] searches Catalog with ?q=, shows empty state on no matches, and clears back", async () => {
    const spy = vi
      .spyOn(api, "getProducts")
      .mockResolvedValueOnce(sampleProducts)
      .mockResolvedValueOnce([sampleProducts[0]])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce(sampleProducts);

    render(<Catalog onAddToCart={vi.fn()} cartItemCount={0} onGoToCheckout={vi.fn()} />);

    expect(await screen.findByText("UniMerch Classic Hoodie")).toBeInTheDocument();
    expect(spy).toHaveBeenCalledWith();

    const input = screen.getByTestId("catalog-search-input");
    fireEvent.change(input, { target: { value: "hoodie" } });
    fireEvent.submit(screen.getByTestId("catalog-search-form"));

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith("hoodie");
    });
    expect(screen.queryByText("UniMerch Tote Bag")).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: "nonexistent-item" } });
    fireEvent.submit(screen.getByTestId("catalog-search-form"));
    expect(await screen.findByTestId("catalog-empty")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("catalog-search-clear"));
    await waitFor(() => {
      expect(spy).toHaveBeenLastCalledWith();
    });
    expect(await screen.findByText("UniMerch Tote Bag")).toBeInTheDocument();
  });

  it("[TEST-59][AC-46] filters OperatorOrders by status and customer email", async () => {
    const spy = vi
      .spyOn(api, "getOperatorOrders")
      .mockResolvedValueOnce(sampleOrders)
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce(sampleOrders);

    render(<OperatorOrders />);

    expect(await screen.findByTestId("order-row-101")).toBeInTheDocument();
    expect(spy).toHaveBeenCalledWith("active");

    fireEvent.change(screen.getByTestId("operator-status-filter"), {
      target: { value: "READY" },
    });
    fireEvent.change(screen.getByTestId("operator-email-filter"), {
      target: { value: "customer1" },
    });
    fireEvent.click(screen.getByTestId("operator-filter-apply"));

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith("active", {
        status: "READY",
        email: "customer1",
      });
    });
    expect(await screen.findByTestId("operator-orders-empty")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("operator-filter-clear"));
    await waitFor(() => {
      expect(spy).toHaveBeenLastCalledWith("active");
    });
  });
});
