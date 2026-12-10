# Feature Contract: F-10 — Operator Order & Sales Metrics Dashboard (**P0 Required**)

**Sprint:** Sprint 3 (`D2-13`)
**Feature ID:** `F-10`
**Priority:** `P0` Required
**Primary Actor:** `OPERATOR`
**Linked Requirements:** `FR-12`, `BR-08`, `BR-14`, `NFR-01`, `NFR-05`, `NFR-07`
**Planned Acceptance Criteria:** `AC-39`–`AC-43`

---

## 1. Feature SDS & Business Workflow
1. Store operators view a real-time **Sales & Order Analytics Dashboard** (`/operator/analytics`) backed by a dedicated aggregation endpoint `GET /api/operator/analytics`.
2. **Revenue & Order Metrics (`BR-14`, minor units — satang):**
   - `totalOrders`: count of all orders in DB (optionally filtered by `?from=` / `?to=` ISO dates).
   - `completedOrders`: count of orders with `status = 'COMPLETED'`.
   - `cancelledOrRejectedOrders`: count of orders with `status IN ('CANCELLED', 'REJECTED')`.
   - `netRevenueMinor`: sum of `Order.totalMinor` across non-cancelled and non-rejected orders (`status NOT IN ('CANCELLED', 'REJECTED')`) where `paymentStatus = 'PAID'`, plus separate `grossActiveRevenueMinor` (all non-cancelled/non-rejected regardless of payment) so paid vs pending revenue is transparent.
   - `statusBreakdown`: counts grouped across all 7 `OrderStatus` values (`PLACED`, `ACCEPTED`, `PREPARING`, `READY`, `COMPLETED`, `REJECTED`, `CANCELLED`).
   - `paymentBreakdown`: counts across `UNPAID`, `PAID`, `FAILED`.
   - `topProducts`: top 5 merchandise items ranked by total `quantity` sold across non-cancelled/non-rejected orders (`productId`, `name`, `unitsSold`, `revenueMinor`).
   - `dailySummary`: orders and revenue aggregated by calendar day (`YYYY-MM-DD`) in chronological order.
3. Optional query filters: `?from=YYYY-MM-DD` and `?to=YYYY-MM-DD` (strict ISO date validation; `from > to` → `400`).

---

## 2. Validation, Security & Error Responses
- Unauthenticated → `401 Unauthorized`; `CUSTOMER` role → `403 Forbidden` (`BR-08`, `NFR-01`).
- Malformed `from`/`to` date or `from > to` → `400 Bad Request` (`NFR-07`, safe `{ error }`).
- Empty DB or zero matching orders → `200 OK` with zeroed counters and `topProducts: []`, `dailySummary: []`.
- All currency values remain integer satang (`*Minor`) formatted only in UI with shared `formatTHB` (`฿`).

---

## 3. API Definitions
- `GET /api/operator/analytics` (`OPERATOR`, optional `?from=&to=`) → `200 OK`:
  ```json
  {
    "summary": {
      "totalOrders": 12,
      "completedOrders": 5,
      "cancelledOrRejectedOrders": 2,
      "netRevenueMinor": 295000,
      "grossActiveRevenueMinor": 410000,
      "statusBreakdown": { "PLACED": 1, "ACCEPTED": 2, "PREPARING": 1, "READY": 1, "COMPLETED": 5, "REJECTED": 1, "CANCELLED": 1 },
      "paymentBreakdown": { "UNPAID": 4, "PAID": 7, "FAILED": 1 },
      "topProducts": [{ "productId": 1, "name": "UniMerch Classic Hoodie", "unitsSold": 6, "revenueMinor": 354000 }],
      "dailySummary": [{ "date": "2026-12-10", "orderCount": 12, "netRevenueMinor": 295000 }]
    }
  }
  ```

---

## 4. UI & Navigation
- Operator navigation (`Navbar.tsx`) adds **Sales Analytics** (`data-testid="nav-operator-analytics"`) visible strictly to `OPERATOR` (never `CUSTOMER`).
- `OperatorAnalytics.tsx` renders KPI cards (Net Revenue `฿`, Completed Orders, Total Orders, Cancelled/Rejected), Status & Payment Breakdown badges, Top Products table, Daily Summary list, and optional Date Range filter (`Apply` / `Reset`).

---

## 5. Numbered Acceptance Criteria
- **AC-39 (`FR-12`, `BR-14`):** `GET /api/operator/analytics` computes accurate integer minor-unit `netRevenueMinor` excluding `CANCELLED`/`REJECTED`, plus `statusBreakdown` and `paymentBreakdown`.
- **AC-40 (`BR-14`):** `topProducts` accurately ranks top products by units sold excluding `CANCELLED`/`REJECTED` orders, and `dailySummary` groups counts/revenue by day.
- **AC-41 (`FR-12`, `NFR-07`):** Optional `?from=&to=` filters narrow metrics cleanly; invalid dates or `from > to` return `400`; empty datasets return zeroed metrics safely (`200`).
- **AC-42 (`BR-08`, `NFR-01`):** Anon → `401`, `CUSTOMER` → `403`, and `Navbar` exposes `Sales Analytics` strictly to `OPERATOR`.
- **AC-43 (`FR-12`):** `<OperatorAnalytics />` renders KPI cards, status breakdown, top products, and date filter with `formatTHB` (`฿`), loading, empty, and error states.
