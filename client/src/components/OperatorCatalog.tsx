import React, { useState, useEffect } from "react";
import {
  Product,
  formatTHB,
  getOperatorProducts,
  createOperatorProduct,
  updateOperatorProduct,
} from "../api.js";

export const OperatorCatalog: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [priceMinor, setPriceMinor] = useState<string>("");
  const [stockQuantity, setStockQuantity] = useState<string>("");
  const [isActive, setIsActive] = useState<boolean>(true);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getOperatorProducts();
      setProducts(data);
    } catch (err: any) {
      setError(err?.message || "Failed to load operator catalog");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setPriceMinor("");
    setStockQuantity("");
    setIsActive(true);
  };

  const handleStartEdit = (product: Product) => {
    setError(null);
    setSuccessMessage(null);
    setEditingId(product.id);
    setName(product.name);
    setDescription(product.description ?? "");
    setPriceMinor(String(product.priceMinor));
    setStockQuantity(String(product.stockQuantity));
    setIsActive(product.isActive);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const parsedPrice = Number(priceMinor);
    const parsedStock = Number(stockQuantity);

    if (!Number.isInteger(parsedPrice) || parsedPrice < 1) {
      setError("Price (satang) must be a positive integer");
      return;
    }
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      setError("Stock Quantity must be a non-negative integer");
      return;
    }

    try {
      setSubmitting(true);
      if (editingId === null) {
        const created = await createOperatorProduct({
          name: name.trim(),
          description: description.trim() || null,
          priceMinor: parsedPrice,
          stockQuantity: parsedStock,
          isActive,
        });
        setProducts((prev) =>
          [...prev, created].sort((a, b) => a.name.localeCompare(b.name))
        );
        setSuccessMessage(`Product "${created.name}" created.`);
      } else {
        const updated = await updateOperatorProduct(editingId, {
          name: name.trim(),
          description: description.trim() || null,
          priceMinor: parsedPrice,
          stockQuantity: parsedStock,
          isActive,
        });
        setProducts((prev) =>
          prev
            .map((p) => (p.id === updated.id ? updated : p))
            .sort((a, b) => a.name.localeCompare(b.name))
        );
        setSuccessMessage(`Product "${updated.name}" updated.`);
      }
      resetForm();
    } catch (err: any) {
      setError(err?.message || "Failed to save product");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (product: Product) => {
    try {
      setTogglingId(product.id);
      setError(null);
      setSuccessMessage(null);
      const updated = await updateOperatorProduct(product.id, {
        isActive: !product.isActive,
      });
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setSuccessMessage(
        `Product "${updated.name}" marked ${updated.isActive ? "Active" : "Inactive"}.`
      );
    } catch (err: any) {
      setError(err?.message || "Failed to update product status");
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) {
    return (
      <div className="card shadow-sm p-4 text-center" data-testid="operator-catalog-loading">
        <div className="spinner-border text-primary my-3" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="text-muted">Loading operator catalog...</p>
      </div>
    );
  }

  const previewPrice = Number(priceMinor);
  const showPricePreview =
    priceMinor !== "" && Number.isInteger(previewPrice) && previewPrice > 0;

  return (
    <div className="card shadow-sm p-4" data-testid="operator-catalog-view">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h2 className="h4 fw-bold mb-1">Manage Catalog</h2>
          <p className="text-muted small mb-0">
            Create products, adjust prices and stock, or deactivate archived merchandise.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={fetchProducts}
          disabled={loading || submitting}
        >
          ↻ Refresh Catalog
        </button>
      </div>

      {error && (
        <div className="alert alert-danger py-2 small mb-3" role="alert">
          {error}
        </div>
      )}

      {successMessage && (
        <div
          className="alert alert-success py-2 small mb-3"
          data-testid="operator-catalog-success"
        >
          {successMessage}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="border rounded p-3 bg-light mb-4"
        data-testid="operator-product-form"
      >
        <h3 className="h6 fw-semibold mb-3">
          {editingId === null ? "Add New Product" : `Edit Product #${editingId}`}
        </h3>
        <div className="row g-3">
          <div className="col-md-4">
            <label htmlFor="prod-name" className="form-label small fw-semibold">
              Product Name
            </label>
            <input
              id="prod-name"
              type="text"
              className="form-control form-control-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={100}
            />
          </div>

          <div className="col-md-4">
            <label htmlFor="prod-desc" className="form-label small fw-semibold">
              Description
            </label>
            <input
              id="prod-desc"
              type="text"
              className="form-control form-control-sm"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={500}
            />
          </div>

          <div className="col-md-2">
            <label htmlFor="prod-price" className="form-label small fw-semibold">
              Price (satang)
            </label>
            <input
              id="prod-price"
              type="number"
              className="form-control form-control-sm"
              value={priceMinor}
              onChange={(e) => setPriceMinor(e.target.value)}
              min={1}
              step={1}
              required
            />
            {showPricePreview && (
              <div className="form-text">{formatTHB(previewPrice)}</div>
            )}
          </div>

          <div className="col-md-2">
            <label htmlFor="prod-stock" className="form-label small fw-semibold">
              Stock Quantity
            </label>
            <input
              id="prod-stock"
              type="number"
              className="form-control form-control-sm"
              value={stockQuantity}
              onChange={(e) => setStockQuantity(e.target.value)}
              min={0}
              step={1}
              required
            />
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center mt-3">
          <div className="form-check">
            <input
              id="prod-active"
              type="checkbox"
              className="form-check-input"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            <label htmlFor="prod-active" className="form-check-label small">
              Active in customer catalog
            </label>
          </div>

          <div className="d-flex gap-2">
            {editingId !== null && (
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={resetForm}
                disabled={submitting}
              >
                Cancel Edit
              </button>
            )}
            <button
              type="submit"
              className="btn btn-sm btn-primary"
              disabled={submitting}
            >
              {submitting
                ? "Saving..."
                : editingId === null
                ? "Create Product"
                : "Save Changes"}
            </button>
          </div>
        </div>
      </form>

      {products.length === 0 ? (
        <div className="text-center py-4 text-muted" data-testid="operator-catalog-empty">
          No catalog items found. Create a product above to populate the store.
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th scope="col">Product</th>
                <th scope="col" className="text-end">Price</th>
                <th scope="col" className="text-end">Stock</th>
                <th scope="col" className="text-center">Status</th>
                <th scope="col" className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} data-testid={`catalog-row-${product.id}`}>
                  <td>
                    <div className="fw-semibold">{product.name}</div>
                    {product.description && (
                      <div className="text-muted small">{product.description}</div>
                    )}
                  </td>
                  <td className="text-end font-monospace">{formatTHB(product.priceMinor)}</td>
                  <td className="text-end">{product.stockQuantity}</td>
                  <td className="text-center">
                    <span
                      className={`badge ${product.isActive ? "bg-success" : "bg-secondary"}`}
                      data-testid={`product-status-badge-${product.id}`}
                    >
                      {product.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="text-center">
                    <div className="d-inline-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        data-testid={`edit-product-${product.id}`}
                        onClick={() => handleStartEdit(product)}
                        disabled={submitting || togglingId === product.id}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${
                          product.isActive ? "btn-outline-warning" : "btn-outline-success"
                        }`}
                        data-testid={`toggle-active-${product.id}`}
                        onClick={() => handleToggleActive(product)}
                        disabled={togglingId === product.id}
                      >
                        {product.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
