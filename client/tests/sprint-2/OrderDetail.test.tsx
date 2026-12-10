import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import { OrderDetail } from "../../src/components/OrderDetail.js";
import * as api from "../../src/api.js";

describe("D2-07: OrderDetail Cancel & Rejection UI (F-07 / AC-29)", () => {
  const baseOrder: api.Order = {
    id: 701,
    customerId: 1,
    status: "PLACED",
    totalMinor: 50000,
    createdAt: new Date().toISOString(),
    acceptedAt: null,
    acceptedByOperatorId: null,
    items: [],
  };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("[TEST-39][AC-29] shows Cancel Order button with confirmation only on PLACED orders and updates to CANCELLED", async () => {
    const cancelledOrder: api.Order = { ...baseOrder, status: "CANCELLED" };
    const cancelSpy = vi.spyOn(api, "cancelOrder").mockResolvedValue(cancelledOrder);

    render(<OrderDetail order={baseOrder} onBack={vi.fn()} />);

    const cancelBtn = screen.getByTestId("cancel-order-button");
    expect(cancelBtn).toBeInTheDocument();
    fireEvent.click(cancelBtn);

    const confirmBtn = screen.getByTestId("confirm-cancel-order-button");
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(cancelSpy).toHaveBeenCalledWith(701);
    });
    expect(screen.getByTestId("order-status-badge")).toHaveTextContent("CANCELLED");
  });

  it("[TEST-39][AC-29] hides Cancel button when ACCEPTED and displays rejectionReason on REJECTED order", () => {
    const { rerender } = render(
      <OrderDetail order={{ ...baseOrder, status: "ACCEPTED" }} onBack={vi.fn()} />
    );
    expect(screen.queryByTestId("cancel-order-button")).not.toBeInTheDocument();

    rerender(
      <OrderDetail
        order={{ ...baseOrder, status: "REJECTED", rejectionReason: "Out of stock in warehouse" } as any}
        onBack={vi.fn()}
      />
    );
    expect(screen.getByTestId("order-status-badge")).toHaveTextContent("REJECTED");
    expect(screen.getByTestId("order-rejection-reason")).toHaveTextContent("Out of stock in warehouse");
  });

  it("[TEST-48][AC-38] renders Pay (Simulated Counter Payment) only when eligible, supports Fail->Retry, and shows Digital Counter Receipt when PAID", async () => {
    const eligibleOrder: api.Order = {
      ...baseOrder,
      status: "ACCEPTED",
      paymentStatus: "UNPAID",
    };
    const failedOrder: api.Order = {
      ...eligibleOrder,
      paymentStatus: "FAILED",
    };
    const paidOrder: api.Order = {
      ...eligibleOrder,
      paymentStatus: "PAID",
      paidAt: new Date().toISOString(),
      paymentReference: "SIM-701-ABCD12",
    };

    const paySpy = vi
      .spyOn(api, "payOrder")
      .mockResolvedValueOnce(failedOrder)
      .mockResolvedValueOnce(paidOrder);

    const { rerender } = render(<OrderDetail order={{ ...baseOrder, status: "PLACED", paymentStatus: "UNPAID" }} onBack={vi.fn()} />);
    expect(screen.queryByTestId("pay-order-success-btn")).not.toBeInTheDocument();

    rerender(<OrderDetail order={eligibleOrder} onBack={vi.fn()} />);
    expect(screen.getByTestId("payment-status-badge")).toHaveTextContent("UNPAID");

    fireEvent.click(screen.getByTestId("pay-order-fail-btn"));
    await waitFor(() => expect(paySpy).toHaveBeenCalledWith(701, "FAIL"));
    expect(screen.getByTestId("payment-status-badge")).toHaveTextContent("FAILED");

    fireEvent.click(screen.getByTestId("pay-order-success-btn"));
    await waitFor(() => expect(paySpy).toHaveBeenCalledWith(701, "SUCCESS"));
    expect(screen.getByTestId("payment-status-badge")).toHaveTextContent("PAID");
    expect(screen.getByTestId("digital-counter-receipt")).toHaveTextContent("SIM-701-ABCD12");
  });
});
