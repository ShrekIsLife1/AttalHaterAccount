import React, { useState, useEffect } from "react";
import { Product, getProducts, formatTHB } from "../api.js";

interface CatalogProps {
  onAddToCart: (product: Product, quantity: number) => void;
  cartItemCount: number;
  onGoToCheckout: () => void;
}

export const Catalog: React.FC<CatalogProps> = ({
  onAddToCart,
  cartItemCount,
  onGoToCheckout,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [addedNotice, setAddedNotice] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeSearch, setActiveSearch] = useState("");

  const loadProducts = (query?: string, isMountedCheck?: () => boolean) => {
    setLoading(true);
    setError(null);
    const trimmed = query?.trim();
    const requestPromise = trimmed ? getProducts(trimmed) : getProducts();
    requestPromise
      .then((data) => {
        if (!isMountedCheck || isMountedCheck()) {
          setProducts(data);
          const initQty: Record<number, number> = {};
          data.forEach((p) => {
            initQty[p.id] = 1;
          });
          setQuantities(initQty);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!isMountedCheck || isMountedCheck()) {
          setError(err instanceof Error ? err.message : "Failed to load products");
          setLoading(false);
        }
      });
  };

  useEffect(() => {
    let isMounted = true;
    loadProducts(undefined, () => isMounted);
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    setActiveSearch(trimmed);
    loadProducts(trimmed || undefined);
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setActiveSearch("");
    loadProducts();
  };

  const handleQtyChange = (productId: number, val: number) => {
    const product = products.find((p) => p.id === productId);
    const maxQty = product ? Math.max(1, Math.min(10, product.stockQuantity)) : 10;
    setQuantities((prev) => ({
      ...prev,
      [productId]: Math.max(1, Math.min(maxQty, val)),
    }));
  };

  const handleAdd = (product: Product) => {
    const maxQty = Math.max(1, Math.min(10, product.stockQuantity));
    const qty = Math.min(maxQty, quantities[product.id] || 1);
    onAddToCart(product, qty);
    setAddedNotice(`Added ${qty} × ${product.name} to cart.`);
    setTimeout(() => setAddedNotice(null), 3000);
  };

  if (loading) {
    return (
      <div className="card shadow-sm p-4 text-center" data-testid="catalog-loading">
        <div className="spinner-border text-primary my-4" role="status">
          <span className="visually-hidden">Loading catalog...</span>
        </div>
        <p className="text-muted">Loading campus merchandise...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger shadow-sm d-flex justify-content-between align-items-center" role="alert" data-testid="catalog-error">
        <div>
          <h5>Failed to load catalog</h5>
          <p className="mb-0">{error}</p>
        </div>
        <button
          type="button"
          className="btn btn-outline-danger btn-sm"
          onClick={() => loadProducts(activeSearch || undefined)}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div data-testid="customer-catalog-view">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="h4 fw-bold mb-1">Campus Merchandise Catalog</h2>
          <p className="text-muted small mb-0">Browse and order official UniMerch items</p>
        </div>
        {cartItemCount > 0 && (
          <button
            className="btn btn-primary d-flex align-items-center gap-2"
            onClick={onGoToCheckout}
            data-testid="go-to-checkout-button"
          >
            <span>View Cart / Checkout</span>
            <span className="badge bg-white text-primary rounded-pill">{cartItemCount}</span>
          </button>
        )}
      </div>

      {addedNotice && (
        <div className="alert alert-success py-2 mb-3 small shadow-sm" role="status">
          {addedNotice}
        </div>
      )}

      <form
        onSubmit={handleSearchSubmit}
        className="row g-2 align-items-center mb-4"
        data-testid="catalog-search-form"
      >
        <div className="col-12 col-sm-7 col-md-5">
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Search products by name or description..."
            maxLength={100}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search catalog products"
            data-testid="catalog-search-input"
          />
        </div>
        <div className="col-auto d-flex gap-2">
          <button
            type="submit"
            className="btn btn-sm btn-outline-primary"
            data-testid="catalog-search-submit"
          >
            Search
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={handleClearSearch}
            data-testid="catalog-search-clear"
          >
            Clear
          </button>
        </div>
      </form>

      {products.length === 0 ? (
        <div className="card shadow-sm p-4 text-center text-muted" data-testid="catalog-empty">
          {activeSearch
            ? `No products matching "${activeSearch}".`
            : "No products currently available in the catalog."}
        </div>
      ) : (
        <div className="row g-4" data-testid="product-grid">
          {products.map((product) => {
            const inStock = product.stockQuantity > 0;
            const currentQty = quantities[product.id] || 1;

            return (
              <div key={product.id} className="col-12 col-md-6 col-lg-4">
                <div className="card h-100 shadow-sm border-0 d-flex flex-column" data-testid={`product-card-${product.id}`}>
                  <div className="card-body d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <h3 className="h6 fw-bold mb-0 text-dark">{product.name}</h3>
                      {inStock ? (
                        <span className="badge bg-success-subtle text-success border border-success-subtle" data-testid={`badge-stock-${product.id}`}>
                          In Stock ({product.stockQuantity})
                        </span>
                      ) : (
                        <span className="badge bg-danger-subtle text-danger border border-danger-subtle" data-testid={`badge-stock-${product.id}`}>
                          Out of Stock
                        </span>
                      )}
                    </div>

                    <p className="text-muted small flex-grow-1">{product.description || "Official UniMerch gear."}</p>

                    <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
                      <span className="fs-5 fw-bold text-primary" data-testid={`price-${product.id}`}>
                        {formatTHB(product.priceMinor)}
                      </span>

                      {inStock ? (
                        <div className="d-flex align-items-center gap-2">
                          <input
                            type="number"
                            min="1"
                            max={Math.min(10, product.stockQuantity)}
                            value={currentQty}
                            onChange={(e) => handleQtyChange(product.id, parseInt(e.target.value) || 1)}
                            className="form-control form-control-sm"
                            style={{ width: "65px" }}
                            aria-label={`Quantity for ${product.name}`}
                            data-testid={`qty-input-${product.id}`}
                          />
                          <button
                            className="btn btn-sm btn-outline-primary fw-semibold text-nowrap"
                            onClick={() => handleAdd(product)}
                            data-testid={`add-to-cart-${product.id}`}
                          >
                            Add to Cart
                          </button>
                        </div>
                      ) : (
                        <button
                          className="btn btn-sm btn-secondary disabled"
                          disabled
                          data-testid={`unavailable-btn-${product.id}`}
                        >
                          Unavailable
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
