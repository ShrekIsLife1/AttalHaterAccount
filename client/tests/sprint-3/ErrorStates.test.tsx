import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Catalog } from "../../src/components/Catalog.js";
import * as api from "../../src/api.js";

describe("FD-03: UI Error Recovery (Retry refetch)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("shows error state with Retry button on network failure and refetches on click", async () => {
    const spy = vi
      .spyOn(api, "getProducts")
      .mockRejectedValueOnce(new Error("Network down"))
      .mockResolvedValueOnce([
        {
          id: 1,
          name: "UniMerch Hoodie",
          description: "Warm hoodie",
          priceMinor: 79900,
          stockQuantity: 10,
          isActive: true,
        },
      ]);

    render(<Catalog onAddToCart={vi.fn()} cartItemCount={0} onGoToCheckout={vi.fn()} />);

    expect(await screen.findByTestId("catalog-error")).toBeTruthy();
    const retryBtn = screen.getByRole("button", { name: /retry/i });
    fireEvent.click(retryBtn);

    await waitFor(() => {
      expect(screen.getByText("UniMerch Hoodie")).toBeTruthy();
    });
    expect(spy).toHaveBeenCalledTimes(2);
  });
});
