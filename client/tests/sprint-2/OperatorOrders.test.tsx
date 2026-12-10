import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import { OperatorOrders } from "../../src/components/OperatorOrders.js";
import * as api from "../../src/api.js";

describe("D2-07: OperatorOrders Reject Dialog UI (F-07 / AC-29)", () => {
  const placedOrder: api.Order = {
    id: 801,
    customerId: 1,
    status: "PLACED",
    totalMinor: 75000,
    createdAt: new Date().toISOString(),
    acceptedAt: null,
    acceptedByOperatorId: null,
    items: [],
  };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("[TEST-39][AC-29] opens reject reason dialog, validates non-empty reason, and calls rejectOrder", async () => {
    vi.spyOn(api, "getOperatorOrders").mockResolvedValue([placedOrder]);
    const rejectSpy = vi.spyOn(api, "rejectOrder").mockResolvedValue({
      ...placedOrder,
      status: "REJECTED",
    });

    render(<OperatorOrders />);

    expect(await screen.findByTestId("order-row-801")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("reject-order-btn-801"));

    const input = screen.getByTestId("reject-reason-input");
    fireEvent.change(input, { target: { value: "Damaged item" } });
    fireEvent.click(screen.getByTestId("confirm-reject-btn"));

    await waitFor(() => {
      expect(rejectSpy).toHaveBeenCalledWith(801, "Damaged item");
    });
    expect(screen.queryByTestId("order-row-801")).not.toBeInTheDocument();
  });

  it("[TEST-43][AC-33] displays paymentStatus badge and only single valid next-action button per fulfillment status", async () => {
    const baseTime = new Date().toISOString();
    const orders: api.Order[] = [
      { ...placedOrder, id: 810, status: "PLACED", paymentStatus: "UNPAID", createdAt: baseTime },
      { ...placedOrder, id: 811, status: "ACCEPTED", paymentStatus: "UNPAID", createdAt: baseTime },
      { ...placedOrder, id: 812, status: "PREPARING", paymentStatus: "FAILED", createdAt: baseTime },
      { ...placedOrder, id: 813, status: "READY", paymentStatus: "UNPAID", createdAt: baseTime },
      { ...placedOrder, id: 814, status: "READY", paymentStatus: "PAID", createdAt: baseTime },
      { ...placedOrder, id: 815, status: "COMPLETED", paymentStatus: "PAID", createdAt: baseTime },
    ];

    vi.spyOn(api, "getOperatorOrders").mockResolvedValue(orders);
    const prepareSpy = vi.spyOn(api as any, "prepareOrder").mockResolvedValue({
      ...orders[1],
      status: "PREPARING",
    });
    const readySpy = vi.spyOn(api as any, "readyOrder").mockResolvedValue({
      ...orders[2],
      status: "READY",
    });
    const completeSpy = vi.spyOn(api as any, "completeOrder").mockResolvedValue({
      ...orders[4],
      status: "COMPLETED",
    });

    render(<OperatorOrders />);

    expect(await screen.findByTestId("order-row-811")).toBeInTheDocument();

    // Payment status badges shown
    expect(screen.getByTestId("payment-status-badge-811")).toHaveTextContent("UNPAID");
    expect(screen.getByTestId("payment-status-badge-812")).toHaveTextContent("FAILED");
    expect(screen.getByTestId("payment-status-badge-814")).toHaveTextContent("PAID");

    // Single valid next-action button per status
    const row810 = screen.getByTestId("order-row-810");
    expect(row810).toHaveTextContent("Accept");
    expect(screen.queryByTestId("prepare-order-btn-810")).not.toBeInTheDocument();

    const row811 = screen.getByTestId("order-row-811");
    expect(screen.getByTestId("prepare-order-btn-811")).toHaveTextContent("Start Preparing");
    expect(row811).not.toHaveTextContent("Mark Ready");

    const row812 = screen.getByTestId("order-row-812");
    expect(screen.getByTestId("ready-order-btn-812")).toHaveTextContent("Mark Ready");
    expect(row812).not.toHaveTextContent("Start Preparing");
    expect(screen.queryByTestId("reject-order-btn-812")).not.toBeInTheDocument();

    expect(screen.getByTestId("complete-order-btn-813")).toBeDisabled();
    expect(screen.getByTestId("complete-order-btn-814")).toBeEnabled();
    expect(screen.queryByTestId("complete-order-btn-815")).not.toBeInTheDocument();

    // Trigger prepare, ready, complete transitions
    fireEvent.click(screen.getByTestId("prepare-order-btn-811"));
    await waitFor(() => {
      expect(prepareSpy).toHaveBeenCalledWith(811);
    });
    expect(await screen.findByTestId("ready-order-btn-811")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("ready-order-btn-812"));
    await waitFor(() => {
      expect(readySpy).toHaveBeenCalledWith(812);
    });
    expect(await screen.findByTestId("complete-order-btn-812")).toBeDisabled();

    fireEvent.click(screen.getByTestId("complete-order-btn-814"));
    await waitFor(() => {
      expect(completeSpy).toHaveBeenCalledWith(814);
    });
    expect(screen.queryByTestId("complete-order-btn-814")).not.toBeInTheDocument();
  });
});
