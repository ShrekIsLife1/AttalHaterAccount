import React, { useState, useEffect } from "react";
import { Order, getOrderById, cancelOrder, payOrder, formatTHB } from "../api.js";

interface OrderDetailProps {
  orderId?: number;
  order?: Order;
  onBack: () => void;
  backLabel?: string;
}

export const OrderDetail: React.FC<OrderDetailProps> = ({
  orderId,
  order: initialOrder,
  onBack,
  backLabel = "Back to My Orders",
}) => {
  const [order, setOrder] = useState<Order | null>(initialOrder || null);
  const [loading, setLoading] = useState<boolean>(!initialOrder && !!orderId);
  const [error, setError] = useState<string | null>(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState<boolean>(false);
  const [cancelling, setCancelling] = useState<boolean>(false);
  const [paying, setPaying] = useState<boolean>(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (initialOrder) {
      setOrder(initialOrder);
      setLoading(false);
      return;
    }

    if (orderId) {
      let isMounted = true;
      setLoading(true);
      setError(null);
      getOrderById(orderId)
        .then((fetched) => {
          if (isMounted) {
            setOrder(fetched);
            setLoading(false);
          }
        })
        .catch((err) => {
          if (isMounted) {
            setError(err instanceof Error ? err.message : "Failed to load order details");
            setLoading(false);
          }
        });

      return () => {
        isMounted = false;
      };
    }
  }, [orderId, initialOrder]);

  if (loading) {
    return (
      <div className="card shadow-sm p-4 text-center" data-testid="order-detail-loading">
        <div className="spinner-border text-primary my-4" role="status">
          <span className="visually-hidden">Loading order details...</span>
        </div>
        <p className="text-muted">Retrieving order details from server...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="card shadow-sm p-4" data-testid="order-detail-error">
        <div className="alert alert-danger" role="alert">
          <h5>Order Lookup Error</h5>
          <p className="mb-0">{error || "Order not found."}</p>
        </div>
        <div>
          <button className="btn btn-outline-secondary btn-sm" onClick={onBack}>
            &larr; {backLabel}
          </button>
        </div>
      </div>
    );
  }

  const handleCancelOrder = async () => {
    if (!order || cancelling) return;
    try {
      setCancelling(true);
      setActionError(null);
      const updated = await cancelOrder(order.id);
      setOrder(updated);
      setShowCancelConfirm(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to cancel order");
    } finally {
      setCancelling(false);
    }
  };

  const handlePayOrder = async (outcome: "SUCCESS" | "FAIL") => {
    if (!order || paying) return;
    try {
      setPaying(true);
      setActionError(null);
      const updated = await payOrder(order.id, outcome);
      setOrder(updated);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to process simulated payment");
    } finally {
      setPaying(false);
    }
  };

  const paymentStatus = order.paymentStatus || "UNPAID";
  const isPayEligible =
    ["ACCEPTED", "PREPARING", "READY"].includes(order.status) &&
    ["UNPAID", "FAILED"].includes(paymentStatus);

  return (
    <div className="card shadow-sm border-0 p-4" data-testid="order-detail-view">
      <div className="d-flex justify-content-between align-items-start mb-4">
        <div>
          <div className="d-flex align-items-center gap-2 mb-1">
            <h2 className="h4 fw-bold mb-0">Order #{order.id}</h2>
            <span
              className={`badge ${
                order.status === "ACCEPTED" || order.status === "COMPLETED" || order.status === "READY"
                  ? "bg-success-subtle text-success border border-success-subtle"
                  : order.status === "REJECTED" || order.status === "CANCELLED"
                  ? "bg-danger-subtle text-danger border border-danger-subtle"
                  : order.status === "PREPARING"
                  ? "bg-warning-subtle text-warning-emphasis border border-warning-subtle"
                  : "bg-primary-subtle text-primary border border-primary-subtle"
              } px-2 py-1`}
              data-testid="order-status-badge"
            >
              {order.status}
            </span>
            <span
              className={`badge ${
                paymentStatus === "PAID"
                  ? "bg-success-subtle text-success border border-success-subtle"
                  : paymentStatus === "FAILED"
                  ? "bg-danger-subtle text-danger border border-danger-subtle"
                  : "bg-warning-subtle text-warning-emphasis border border-warning-subtle"
              } px-2 py-1`}
              data-testid="payment-status-badge"
            >
              {paymentStatus}
            </span>
          </div>
          <div className="text-muted small">
            Placed on: {new Date(order.createdAt).toLocaleString()}
          </div>
          {order.acceptedAt && (
            <div className="text-success small">
              Accepted on: {new Date(order.acceptedAt).toLocaleString()}
            </div>
          )}
        </div>
        <div className="d-flex gap-2">
          {order.status === "PLACED" && (
            <button
              className="btn btn-outline-danger btn-sm"
              onClick={() => setShowCancelConfirm(true)}
              disabled={cancelling}
              data-testid="cancel-order-button"
            >
              Cancel Order
            </button>
          )}
          <button className="btn btn-outline-secondary btn-sm" onClick={onBack} data-testid="back-button">
            &larr; {backLabel}
          </button>
        </div>
      </div>

      {actionError && (
        <div className="alert alert-danger py-2 small mb-3" role="alert">
          {actionError}
        </div>
      )}

      {order.status === "REJECTED" && order.rejectionReason && (
        <div className="alert alert-danger py-2 small mb-3" role="alert" data-testid="order-rejection-reason">
          <strong>Rejection Reason:</strong> {order.rejectionReason}
        </div>
      )}

      {showCancelConfirm && order.status === "PLACED" && (
        <div className="alert alert-warning d-flex justify-content-between align-items-center mb-3" role="dialog">
          <span className="small fw-semibold">Confirm cancelling Order #{order.id}? Stock will be restored.</span>
          <div className="d-flex gap-2">
            <button
              className="btn btn-danger btn-sm"
              onClick={handleCancelOrder}
              disabled={cancelling}
              data-testid="confirm-cancel-order-button"
            >
              {cancelling ? "Cancelling..." : "Confirm Cancel"}
            </button>
            <button
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setShowCancelConfirm(false)}
              disabled={cancelling}
            >
              Keep Order
            </button>
          </div>
        </div>
      )}

      <div className="table-responsive mb-4">
        <table className="table align-middle" data-testid="order-items-table">
          <thead className="table-light">
            <tr>
              <th scope="col">Product Item</th>
              <th scope="col" className="text-end">Unit Price (at order time)</th>
              <th scope="col" className="text-center">Quantity</th>
              <th scope="col" className="text-end">Line Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items && order.items.map((item) => (
              <tr key={item.id} data-testid={`order-item-row-${item.productId}`}>
                <td>
                  <div className="fw-semibold text-dark">
                    {item.product?.name || `Product #${item.productId}`}
                  </div>
                  {item.product?.description && (
                    <div className="text-muted small">{item.product.description}</div>
                  )}
                </td>
                <td className="text-end font-monospace" data-testid={`item-price-${item.productId}`}>
                  {formatTHB(item.unitPriceAtOrder)}
                </td>
                <td className="text-center fw-semibold font-monospace" data-testid={`item-qty-${item.productId}`}>
                  {item.quantity}
                </td>
                <td className="text-end fw-semibold font-monospace" data-testid={`item-total-${item.productId}`}>
                  {formatTHB(item.unitPriceAtOrder * item.quantity)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-light p-3 rounded d-flex justify-content-between align-items-center">
        <div>
          <span className="fw-semibold text-dark">Authoritative Order Total</span>
          <div className="text-muted small">Persisted in database minor units (satang)</div>
        </div>
        <div className="fs-4 fw-bold text-primary font-monospace" data-testid="order-grand-total">
          {formatTHB(order.totalMinor)}
        </div>
      </div>

      {isPayEligible && (
        <div className="mt-4 p-3 border rounded bg-white shadow-sm">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div>
              <div className="fw-semibold">Pay (Simulated Counter Payment)</div>
              <div className="text-muted small">
                Synthetic payment simulator — amount is authoritative ({formatTHB(order.totalMinor)}). No card details stored.
              </div>
            </div>
            <div className="d-flex gap-2">
              <button
                className="btn btn-success btn-sm"
                onClick={() => handlePayOrder("SUCCESS")}
                disabled={paying}
                data-testid="pay-order-success-btn"
              >
                {paying ? "Processing..." : "Simulate Pay Success"}
              </button>
              <button
                className="btn btn-outline-danger btn-sm"
                onClick={() => handlePayOrder("FAIL")}
                disabled={paying}
                data-testid="pay-order-fail-btn"
              >
                Simulate Failure
              </button>
            </div>
          </div>
        </div>
      )}

      {paymentStatus === "PAID" && (
        <div className="mt-4 p-3 border border-success rounded bg-success-subtle" data-testid="digital-counter-receipt">
          <div className="fw-bold text-success mb-1">Digital Counter Pickup Receipt</div>
          <div className="small">
            Order <strong>#{order.id}</strong> · Reference: <code>{order.paymentReference || "SIM-PAID"}</code> · Amount:{" "}
            <strong>{formatTHB(order.totalMinor)}</strong>
            {order.paidAt ? ` · Paid at: ${new Date(order.paidAt).toLocaleString()}` : ""}
          </div>
        </div>
      )}

      {order.statusHistory && order.statusHistory.length > 0 && (
        <div className="mt-4" data-testid="order-status-history">
          <h3 className="h6 fw-semibold text-secondary mb-2">Fulfillment Status Timeline</h3>
          <ul className="list-group list-group-flush border rounded">
            {order.statusHistory.map((entry) => (
              <li
                key={entry.id}
                className="list-group-item d-flex justify-content-between align-items-center py-2 small"
                data-testid={`status-history-item-${entry.toStatus}`}
              >
                <div>
                  <span className="fw-semibold">{entry.toStatus}</span>
                  {entry.fromStatus && (
                    <span className="text-muted ms-2">(from {entry.fromStatus})</span>
                  )}
                  {entry.reason && (
                    <span className="text-danger ms-2">— {entry.reason}</span>
                  )}
                </div>
                <span className="text-muted">
                  {new Date(entry.createdAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
