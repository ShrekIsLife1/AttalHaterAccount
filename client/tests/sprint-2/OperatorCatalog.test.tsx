import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import { OperatorCatalog } from "../../src/components/OperatorCatalog.js";
import * as api from "../../src/api.js";

describe("D2-06 / TEST-34: Operator Catalog Management UI (F-06 / AC-24)", () => {
  const initialProducts: api.Product[] = [
    {
      id: 1,
      name: "UniMerch Hoodie",
      description: "Heavyweight campus hoodie",
      priceMinor: 59000,
      stockQuantity: 25,
      isActive: true,
    },
    {
      id: 8,
      name: "Vintage Canvas Tote",
      description: "Archived item",
      priceMinor: 18000,
      stockQuantity: 10,
      isActive: false,
    },
  ];

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders active and inactive products with formatted THB prices and status badges", async () => {
    vi.spyOn(api, "getOperatorProducts" as any).mockResolvedValue(initialProducts);

    render(<OperatorCatalog />);

    await waitFor(() => {
      expect(screen.getByTestId("operator-catalog-view")).toBeInTheDocument();
    });

    expect(screen.getByText("UniMerch Hoodie")).toBeInTheDocument();
    expect(screen.getByText("฿590.00")).toBeInTheDocument();
    expect(screen.getByTestId("product-status-badge-1")).toHaveTextContent(/Active/i);

    expect(screen.getByText("Vintage Canvas Tote")).toBeInTheDocument();
    expect(screen.getByText("฿180.00")).toBeInTheDocument();
    expect(screen.getByTestId("product-status-badge-8")).toHaveTextContent(/Inactive/i);
  });

  it("creates a new product and surfaces server validation errors clearly", async () => {
    vi.spyOn(api, "getOperatorProducts" as any).mockResolvedValue(initialProducts);
    const createSpy = vi.spyOn(api, "createOperatorProduct" as any)
      .mockRejectedValueOnce(new Error("Product name already exists"))
      .mockResolvedValueOnce({
        id: 99,
        name: "Campus Bottle",
        description: "Steel bottle",
        priceMinor: 35000,
        stockQuantity: 20,
        isActive: true,
      });

    render(<OperatorCatalog />);

    await waitFor(() => {
      expect(screen.getByTestId("operator-product-form")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Product Name/i), { target: { value: "Campus Bottle" } });
    fireEvent.change(screen.getByLabelText(/Description/i), { target: { value: "Steel bottle" } });
    fireEvent.change(screen.getByLabelText(/Price \(satang\)/i), { target: { value: "35000" } });
    fireEvent.change(screen.getByLabelText(/Stock Quantity/i), { target: { value: "20" } });

    // First attempt triggers server error alert
    fireEvent.click(screen.getByRole("button", { name: /Create Product/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/Product name already exists/i);
    });

    // Second attempt succeeds and adds item to table
    fireEvent.click(screen.getByRole("button", { name: /Create Product/i }));
    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledTimes(2);
      expect(screen.getByText("Campus Bottle")).toBeInTheDocument();
    });
  });

  it("supports editing product details and toggling active/inactive status", async () => {
    vi.spyOn(api, "getOperatorProducts" as any).mockResolvedValue(initialProducts);
    const updateSpy = vi.spyOn(api, "updateOperatorProduct" as any)
      .mockResolvedValueOnce({
        ...initialProducts[0],
        priceMinor: 65000,
        stockQuantity: 30,
      })
      .mockResolvedValueOnce({
        ...initialProducts[0],
        priceMinor: 65000,
        stockQuantity: 30,
        isActive: false,
      });

    render(<OperatorCatalog />);

    await waitFor(() => {
      expect(screen.getByTestId("catalog-row-1")).toBeInTheDocument();
    });

    // Edit item 1
    fireEvent.click(screen.getByTestId("edit-product-1"));
    fireEvent.change(screen.getByLabelText(/Price \(satang\)/i), { target: { value: "65000" } });
    fireEvent.change(screen.getByLabelText(/Stock Quantity/i), { target: { value: "30" } });
    fireEvent.click(screen.getByRole("button", { name: /Save Changes/i }));

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith(1, expect.objectContaining({
        priceMinor: 65000,
        stockQuantity: 30,
      }));
      expect(screen.getByText("฿650.00")).toBeInTheDocument();
    });

    // Toggle active status on item 1
    fireEvent.click(screen.getByTestId("toggle-active-1"));
    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith(1, { isActive: false });
      expect(screen.getByTestId("product-status-badge-1")).toHaveTextContent(/Inactive/i);
    });
  });
});
