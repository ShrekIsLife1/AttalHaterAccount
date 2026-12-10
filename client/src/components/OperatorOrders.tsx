import React, { useState, useEffect } from "react";
import {
  getOperatorOrders,
  acceptOrder,
  rejectOrder,
  prepareOrder,
  readyOrder,
  completeOrder,
  Order,
  formatTHB,
} from "../api.js";

export const OperatorOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [busyOrderId, setBusyOrderId] = useState<number | null>(null);
  const [rejectingOrderId, setRejectingOrderId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState<string>("");
  const [rejectingBusy, setRejectingBusy] = useState<boolean>(false);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [emailFilter, setEmailFilter] = useState<string>("");

  const fetchOrders = async (statusArg = statusFilter, emailArg = emailFilter) => {
    try {
      setLoading(true);
      setError(null);
      const hasFilters = Boolean(statusArg || emailArg.trim());
      const data = hasFilters
        ? await getOperatorOrders("active", {
            ...(statusArg ? { status: statusArg } : {}),
            ...(emailArg.trim() ? { email: emailArg.trim() } : {}),
          })
        : await getOperatorOrders("active");
      setOrders(data);
    } catch (err: any) {
      setError(err?.message || "Failed to load incoming orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders("", "");
  }, []);

  const handleAccept = async (orderId: number) => {
    try {
      setBusyOrderId(orderId);
      setError(null);
      setSuccessMessage(null);
      await acceptOrder(orderId);
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      setSuccessMessage(`Order #${orderId} accepted successfully.`);
    } catch (err: any) {
      setError(err?.message || `Failed to accept order #${orderId}`);
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleFulfillmentStep = async (
    orderId: number,
    action: (id: number) => Promise<Order>,
    verb: string
  ) => {
    try {
      setBusyOrderId(orderId);
      setError(null);
      setSuccessMessage(null);
      const updated = await action(orderId);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      setSuccessMessage(`Order #${orderId} moved to ${updated.status}.`);
    } catch (err: any) {
      setError(err?.message || `Failed to ${verb} order #${orderId}`);
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingOrderId || rejectingBusy) return;
    const trimmed = rejectReason.trim();
    if (!trimmed) {
      setError("Rejection reason is required.");
      return;
    }
    try {
      setRejectingBusy(true);
      setError(null);
      setSuccessMessage(null);
      await rejectOrder(rejectingOrderId, trimmed);
      setOrders((prev) => prev.filter((o) => o.id !== rejectingOrderId));
      setSuccessMessage(`Order #${rejectingOrderId} rejected.`);
      setRejectingOrderId(null);
      setRejectReason("");
    } catch (err: any) {
      setError(err?.message || `Failed to reject order #${rejectingOrderId}`);
    } finally {
      setRejectingBusy(false);
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    } catch {
      return isoString;
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-success";
      case "READY":
        return "bg-info text-dark";
      case "PREPARING":
        return "bg-warning text-dark";
      case "ACCEPTED":
        return "bg-primary";
      default:
        return "bg-secondary";
    }
  };

  const getPaymentBadgeClass = (paymentStatus?: string) => {
    switch (paymentStatus) {
      case "PAID":
        return "bg-success-subtle text-success border border-success-subtle";
      case "FAILED":
        return "bg-danger-subtle text-danger border border-danger-subtle";
      default:
        return "bg-warning-subtle text-warning-emphasis border border-warning-subtle";
    }
  };

  if (loading) {
    return (
      <div className="card shadow-sm p-4 text-center" data-testid="operator-orders-loading">
        <div className="spinner-border text-primary my-3" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="text-muted">Loading incoming orders queue...</p>
      </div>
    );
  }

  return (
    <div className="card shadow-sm p-4" data-testid="operator-orders-view">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h2 className="h4 fw-bold mb-1">Incoming Orders Queue</h2>
          <p className="text-muted small mb-0">
            Real-time queue of customer orders awaiting operator acceptance and fulfillment.
          </p>
        </div>
        <button
          className="btn btn-sm btn-outline-secondary"
          onClick={() => fetchOrders()}
          disabled={loading || busyOrderId !== null}
        >
          ↻ Refresh Queue
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          fetchOrders();
        }}
        className="row g-2 align-items-end mb-3 pb-3 border-bottom"
        data-testid="operator-filter-form"
      >
        <div className="col-12 col-sm-4 col-md-3">
          <label className="form-label small text-muted mb-1">Status</label>
          <select
            className="form-select form-select-sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            data-testid="operator-status-filter"
          >
            <option value="">All Active</option>
            <option value="PLACED">PLACED</option>
            <option value="ACCEPTED">ACCEPTED</option>
            <option value="PREPARING">PREPARING</option>
            <option value="READY">READY</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="REJECTED">REJECTED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
        <div className="col-12 col-sm-4 col-md-4">
          <label className="form-label small text-muted mb-1">Customer Email</label>
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Filter by customer email..."
            value={emailFilter}
            onChange={(e) => setEmailFilter(e.target.value)}
            data-testid="operator-email-filter"
          />
        </div>
        <div className="col-auto d-flex gap-2">
          <button
            type="submit"
            className="btn btn-sm btn-primary"
            disabled={loading || busyOrderId !== null}
            data-testid="operator-filter-apply"
          >
            Filter
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={() => {
              setStatusFilter("");
              setEmailFilter("");
              fetchOrders("", "");
            }}
            disabled={loading || busyOrderId !== null}
            data-testid="operator-filter-clear"
          >
            Clear
          </button>
        </div>
      </form>

      {error && (
        <div className="alert alert-danger py-2 small mb-3" role="alert">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="alert alert-success py-2 small mb-3" role="alert">
          {successMessage}
        </div>
      )}

      {rejectingOrderId !== null && (
        <form onSubmit={handleRejectSubmit} className="alert alert-warning p-3 mb-3" role="dialog">
          <div className="fw-semibold small mb-2">Reject Order #{rejectingOrderId} — Required Reason:</div>
          <div className="d-flex gap-2">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Enter rejection reason (1–200 chars)"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              maxLength={200}
              data-testid="reject-reason-input"
            />
            <button
              type="submit"
              className="btn btn-danger btn-sm text-nowrap"
              disabled={rejectingBusy}
              data-testid="confirm-reject-btn"
            >
              {rejectingBusy ? "Rejecting..." : "Confirm Reject"}
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => {
                setRejectingOrderId(null);
                setRejectReason("");
              }}
              disabled={rejectingBusy}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {orders.length === 0 ? (
        <div className="text-center py-5" data-testid="operator-orders-empty">
          <div className="display-6 text-muted mb-2">✓</div>
          <h3 className="h6 fw-semibold text-secondary mb-1">All caught up! No pending incoming orders</h3>
          <p className="text-muted small">New customer orders will appear here automatically.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th scope="col" style={{ width: "90px" }}>Order</th>
                <th scope="col">Customer</th>
                <th scope="col">Items</th>
                <th scope="col">Status</th>
                <th scope="col">Payment</th>
                <th scope="col">Placed At</th>
                <th scope="col" className="text-end">Total</th>
                <th scope="col" className="text-center" style={{ width: "210px" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const isBusy = busyOrderId === order.id;
                const customerEmail =
                  (order as any).customer?.email ||
                  (order as any).customerEmail ||
                  `Customer #${order.customerId}`;
                const totalItemCount =
                  order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
                const paymentStatus = order.paymentStatus || "UNPAID";

                return (
                  <tr key={order.id} data-testid={`order-row-${order.id}`}>
                    <td className="fw-bold text-primary">#{order.id}</td>
                    <td>
                      <div>{customerEmail}</div>
                      {(order as any).customer?.name && (
                        <div className="text-muted small">{(order as any).customer.name}</div>
                      )}
                    </td>
                    <td>
                      <span className="badge bg-secondary me-1">{totalItemCount} items</span>
                      <small className="text-muted">
                        {order.items
                          ?.map(
                            (i) => `${(i as any).product?.name || `Item ${i.productId}`} (×${i.quantity})`
                          )
                          .join(", ")}
                      </small>
                    </td>
                    <td>
                      <span
                        className={`badge ${getStatusBadgeClass(order.status)}`}
                        data-testid={`operator-order-status-${order.id}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${getPaymentBadgeClass(paymentStatus)}`}
                        data-testid={`payment-status-badge-${order.id}`}
                      >
                        {paymentStatus}
                      </span>
                    </td>
                    <td className="text-muted small">{formatDate(order.createdAt)}</td>
                    <td className="text-end fw-bold">{formatTHB(order.totalMinor)}</td>
                    <td className="text-center">
                      <div className="d-flex justify-content-center align-items-center gap-1 flex-wrap">
                        {order.status === "PLACED" && (
                          <button
                            className="btn btn-sm btn-success px-3"
                            onClick={() => handleAccept(order.id)}
                            disabled={isBusy || rejectingBusy}
                          >
                            {isBusy ? (
                              <>
                                <span
                                  className="spinner-border spinner-border-sm me-1"
                                  role="status"
                                  aria-hidden="true"
                                ></span>
                                Accepting...
                              </>
                            ) : (
                              "Accept"
                            )}
                          </button>
                        )}
                        {order.status === "ACCEPTED" && (
                          <button
                            className="btn btn-sm btn-primary text-nowrap"
                            onClick={() => handleFulfillmentStep(order.id, prepareOrder, "prepare")}
                            disabled={isBusy || rejectingBusy}
                            data-testid={`prepare-order-btn-${order.id}`}
                          >
                            {isBusy ? "Updating..." : "Start Preparing"}
                          </button>
                        )}
                        {order.status === "PREPARING" && (
                          <button
                            className="btn btn-sm btn-info text-dark text-nowrap"
                            onClick={() => handleFulfillmentStep(order.id, readyOrder, "mark ready")}
                            disabled={isBusy || rejectingBusy}
                            data-testid={`ready-order-btn-${order.id}`}
                          >
                            {isBusy ? "Updating..." : "Mark Ready"}
                          </button>
                        )}
                        {order.status === "READY" && (
                          <button
                            className="btn btn-sm btn-success text-nowrap"
                            onClick={() => handleFulfillmentStep(order.id, completeOrder, "complete")}
                            disabled={isBusy || rejectingBusy || paymentStatus !== "PAID"}
                            title={paymentStatus !== "PAID" ? "Order must be PAID before completion" : undefined}
                            data-testid={`complete-order-btn-${order.id}`}
                          >
                            {isBusy ? "Completing..." : "Complete"}
                          </button>
                        )}
                        {(order.status === "PLACED" || order.status === "ACCEPTED") && (
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => {
                              setRejectingOrderId(order.id);
                              setRejectReason("");
                              setError(null);
                            }}
                            disabled={isBusy || rejectingBusy}
                            data-testid={`reject-order-btn-${order.id}`}
                          >
                            Reject
                          </button>
                        )}
                        {order.status === "COMPLETED" && (
                          <span className="text-muted small">Completed</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
