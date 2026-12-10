import React, { useState, useEffect } from "react";
import { AnalyticsSummary, getOperatorAnalytics, formatTHB } from "../api.js";

export const OperatorAnalytics: React.FC = () => {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");

  const loadAnalytics = async (from?: string, to?: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await getOperatorAnalytics(from || undefined, to || undefined);
      setSummary(data);
    } catch (err: any) {
      setError(err?.message || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    loadAnalytics(fromDate, toDate);
  };

  const handleReset = () => {
    setFromDate("");
    setToDate("");
    loadAnalytics("", "");
  };

  return (
    <div className="card shadow-sm p-4" data-testid="operator-analytics-view">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h2 className="h4 fw-bold mb-1">Sales & Order Analytics</h2>
          <p className="text-muted small mb-0">
            Authoritative minor-unit revenue (excluding CANCELLED/REJECTED) and order status breakdown.
          </p>
        </div>
        <form onSubmit={handleApply} className="d-flex align-items-center gap-2 flex-wrap">
          <input
            type="date"
            className="form-control form-control-sm"
            style={{ width: "auto" }}
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            aria-label="From date"
            data-testid="analytics-from-date"
          />
          <input
            type="date"
            className="form-control form-control-sm"
            style={{ width: "auto" }}
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            aria-label="To date"
            data-testid="analytics-to-date"
          />
          <button type="submit" className="btn btn-sm btn-primary" data-testid="analytics-apply-filter">
            Apply
          </button>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleReset}>
            Reset
          </button>
        </form>
      </div>

      {error && (
        <div className="alert alert-danger py-2 small mb-3" role="alert" data-testid="analytics-error">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-4" data-testid="analytics-loading">
          <div className="spinner-border text-primary" role="status" />
        </div>
      ) : !summary || summary.totalOrders === 0 ? (
        <div className="text-center py-5 text-muted" data-testid="analytics-empty">
          No orders recorded for the selected period.
        </div>
      ) : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-md-3">
              <div className="p-3 bg-light rounded border">
                <div className="small text-muted">Net Paid Revenue</div>
                <div className="h4 fw-bold text-success mb-0" data-testid="kpi-net-revenue">
                  {formatTHB(summary.netRevenueMinor)}
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="p-3 bg-light rounded border">
                <div className="small text-muted">Completed Orders</div>
                <div className="h4 fw-bold mb-0" data-testid="kpi-completed-orders">
                  {summary.completedOrders}
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="p-3 bg-light rounded border">
                <div className="small text-muted">Total Orders</div>
                <div className="h4 fw-bold mb-0" data-testid="kpi-total-orders">
                  {summary.totalOrders}
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="p-3 bg-light rounded border">
                <div className="small text-muted">Cancelled / Rejected</div>
                <div className="h4 fw-bold text-danger mb-0" data-testid="kpi-cancelled-rejected">
                  {summary.cancelledOrRejectedOrders}
                </div>
              </div>
            </div>
          </div>

          <div className="mb-4">
            <h3 className="h6 fw-bold mb-2">Status & Payment Breakdown</h3>
            <div className="d-flex flex-wrap gap-2 mb-2">
              {Object.entries(summary.statusBreakdown).map(([st, count]) => (
                <span key={st} className="badge bg-secondary-subtle text-dark border">
                  {st}: {count}
                </span>
              ))}
            </div>
            <div className="d-flex flex-wrap gap-2">
              {Object.entries(summary.paymentBreakdown).map(([ps, count]) => (
                <span key={ps} className="badge bg-info-subtle text-dark border">
                  {ps}: {count}
                </span>
              ))}
            </div>
          </div>

          <div className="table-responsive">
            <h3 className="h6 fw-bold mb-2">Top Products</h3>
            <table className="table table-sm align-middle">
              <thead className="table-light">
                <tr>
                  <th>Product</th>
                  <th className="text-end">Units Sold</th>
                  <th className="text-end">Active Revenue</th>
                </tr>
              </thead>
              <tbody>
                {summary.topProducts.map((p) => (
                  <tr key={p.productId}>
                    <td>{p.name}</td>
                    <td className="text-end">{p.unitsSold}</td>
                    <td className="text-end font-monospace">{formatTHB(p.revenueMinor)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};
