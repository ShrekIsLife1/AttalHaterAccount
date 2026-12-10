import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import App from "../../src/App.js";
import * as api from "../../src/api.js";

describe("D2-10 / TEST-51: Sprint 2 Integrated End-to-End UI Journeys (F-06..F-09)", () => {
  const customerUser: api.User = {
    id: 1,
    email: "customer1@example.com",
    name: "Alice Customer",
    role: "CUSTOMER",
  };

  const operatorUser: api.User = {
    id: 4,
    email: "operator1@example.com",
    name: "Dave Operator",
    role: "OPERATOR",
  };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("[TEST-51][UI E2E 1/2] Operator uses Manage Products (/operator/catalog) and advances fulfillment queue in App", async () => {
    const queueOrders: api.Order[] = [
      {
        id: 901,
        customerId: 1,
        status: "ACCEPTED",
        paymentStatus: "PAID",
        totalMinor: 59000,
        createdAt: "2026-12-10T08:00:00.000Z",
        items: [],
      },
      {
        id: 902,
        customerId: 1,
        status: "READY",
        paymentStatus: "PAID",
        totalMinor: 29000,
        createdAt: "2026-12-10T08:05:00.000Z",
        items: [],
      },
    ];

    vi.spyOn(api, "getMe").mockResolvedValue(operatorUser);
    vi.spyOn(api, "getOperatorOrders").mockResolvedValue(queueOrders);
    vi.spyOn(api, "getOperatorProducts").mockResolvedValue([]);
    const createProdSpy = vi.spyOn(api, "createOperatorProduct").mockResolvedValue({
      id: 99,
      name: "Campus Varsity Patch",
      description: "Embroidered patch",
      priceMinor: 19000,
      stockQuantity: 25,
      isActive: true,
    });
    const prepareSpy = vi.spyOn(api, "prepareOrder").mockResolvedValue({
      ...queueOrders[0],
      status: "PREPARING",
    });
    const completeSpy = vi.spyOn(api, "completeOrder").mockResolvedValue({
      ...queueOrders[1],
      status: "COMPLETED",
    });

    render(<App />);

    // 1. Role-scoped operator navigation includes Incoming Orders & Manage Products (no customer tabs)
    expect(await screen.findByTestId("nav-incoming-orders")).toBeInTheDocument();
    expect(screen.getByTestId("nav-operator-catalog")).toBeInTheDocument();
    expect(screen.queryByTestId("nav-catalog")).not.toBeInTheDocument();

    // 2. Operator advances fulfillment statuses directly from queue
    expect(await screen.findByTestId("order-row-901")).toBeInTheDocument();
    expect(screen.getByTestId("payment-status-badge-901")).toHaveTextContent("PAID");

    fireEvent.click(screen.getByTestId("prepare-order-btn-901"));
    await waitFor(() => expect(prepareSpy).toHaveBeenCalledWith(901));
    expect(await screen.findByTestId("ready-order-btn-901")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("complete-order-btn-902"));
    await waitFor(() => expect(completeSpy).toHaveBeenCalledWith(902));
    expect(screen.getByTestId("operator-order-status-902")).toHaveTextContent("COMPLETED");

    // 3. Operator opens Manage Products (/operator/catalog) & creates a product
    fireEvent.click(screen.getByTestId("nav-operator-catalog"));
    expect(await screen.findByTestId("operator-catalog-view")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Product Name/i), {
      target: { value: "Campus Varsity Patch" },
    });
    fireEvent.change(screen.getByLabelText(/Price \(satang\)/i), {
      target: { value: "19000" },
    });
    fireEvent.change(screen.getByLabelText(/Stock Quantity/i), {
      target: { value: "25" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Create Product/i }));

    await waitFor(() =>
      expect(createProdSpy).toHaveBeenCalledWith({
        name: "Campus Varsity Patch",
        description: null,
        priceMinor: 19000,
        stockQuantity: 25,
        isActive: true,
      })
    );
    expect(await screen.findByTestId("catalog-row-99")).toHaveTextContent("Campus Varsity Patch");
  });

  it("[TEST-51][UI E2E 2/2] Customer navigates My Orders -> cancels PLACED order & pays READY order to view timeline + counter receipt", async () => {
    const placedOrder: api.Order = {
      id: 951,
      customerId: 1,
      status: "PLACED",
      paymentStatus: "UNPAID",
      totalMinor: 25000,
      createdAt: "2026-12-10T09:00:00.000Z",
      items: [],
      statusHistory: [
        {
          id: 1,
          orderId: 951,
          fromStatus: null,
          toStatus: "PLACED",
          changedByUserId: 1,
          createdAt: "2026-12-10T09:00:00.000Z",
        },
      ],
    };

    const readyOrder: api.Order = {
      id: 952,
      customerId: 1,
      status: "READY",
      paymentStatus: "UNPAID",
      totalMinor: 75000,
      createdAt: "2026-12-10T09:10:00.000Z",
      items: [],
      statusHistory: [
        {
          id: 2,
          orderId: 952,
          fromStatus: null,
          toStatus: "PLACED",
          changedByUserId: 1,
          createdAt: "2026-12-10T09:10:00.000Z",
        },
        {
          id: 3,
          orderId: 952,
          fromStatus: "PLACED",
          toStatus: "ACCEPTED",
          changedByUserId: 4,
          createdAt: "2026-12-10T09:15:00.000Z",
        },
        {
          id: 4,
          orderId: 952,
          fromStatus: "ACCEPTED",
          toStatus: "PREPARING",
          changedByUserId: 4,
          createdAt: "2026-12-10T09:20:00.000Z",
        },
        {
          id: 5,
          orderId: 952,
          fromStatus: "PREPARING",
          toStatus: "READY",
          changedByUserId: 4,
          createdAt: "2026-12-10T09:25:00.000Z",
        },
      ],
    };

    vi.spyOn(api, "getMe").mockResolvedValue(customerUser);
    vi.spyOn(api, "getProducts").mockResolvedValue([]);
    vi.spyOn(api, "getMyOrders").mockResolvedValue([placedOrder, readyOrder]);
    vi.spyOn(api, "getOrderById").mockImplementation(async (id: number) =>
      id === 951 ? placedOrder : readyOrder
    );
    const cancelSpy = vi.spyOn(api, "cancelOrder").mockResolvedValue({
      ...placedOrder,
      status: "CANCELLED",
    });
    const paySpy = vi.spyOn(api, "payOrder").mockResolvedValue({
      ...readyOrder,
      paymentStatus: "PAID",
      paidAt: "2026-12-10T09:30:00.000Z",
      paymentReference: "SIM-952-E2E99",
    });

    render(<App />);

    // Open My Orders
    fireEvent.click(await screen.findByTestId("nav-my-orders"));
    expect(await screen.findByTestId("view-order-951")).toBeInTheDocument();

    // Cancel placed order #951
    fireEvent.click(screen.getByTestId("view-order-951"));
    expect(await screen.findByTestId("cancel-order-button")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("cancel-order-button"));
    fireEvent.click(screen.getByTestId("confirm-cancel-order-button"));
    await waitFor(() => expect(cancelSpy).toHaveBeenCalledWith(951));
    expect(screen.getByTestId("order-status-badge")).toHaveTextContent("CANCELLED");

    // Back -> open ready order #952 -> verify timeline + simulate payment receipt
    fireEvent.click(screen.getByTestId("back-button"));
    expect(await screen.findByTestId("view-order-952")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("view-order-952"));

    const timeline = await screen.findByTestId("order-status-history");
    expect(timeline).toHaveTextContent("PREPARING");
    expect(timeline).toHaveTextContent("READY");

    fireEvent.click(screen.getByTestId("pay-order-success-btn"));
    await waitFor(() => expect(paySpy).toHaveBeenCalledWith(952, "SUCCESS"));
    expect(screen.getByTestId("payment-status-badge")).toHaveTextContent("PAID");
    expect(screen.getByTestId("digital-counter-receipt")).toHaveTextContent("SIM-952-E2E99");
  });
});
