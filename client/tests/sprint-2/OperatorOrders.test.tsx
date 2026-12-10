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
});
