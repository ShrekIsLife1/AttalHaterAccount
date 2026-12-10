# Feature Contract: F-09 — Simulated Payment & Digital Counter Receipt

**Sprint:** Sprint 2
**Feature ID:** F-09
**Primary Actors:** Customer (payer), Operator (views status)
**Linked Requirements:** `FR-11`, `BR-13`, `NFR-01`, `NFR-07`
**Planned Acceptance Criteria:** `AC-34`–`AC-38`

---

## 1. Feature SDS & Business Workflow
1. All new orders initialize with `paymentStatus = 'UNPAID'` (`BR-13`).
2. Owning customer calls `POST /api/orders/:id/pay` with `{ "outcome": "SUCCESS" | "FAIL" }` (clearly labelled simulated payment; zero card/external fields accepted or stored).
3. Eligibility:
   - `order.customerId === session.userId` (other customer → `404`; operator → `403`).
   - `order.status` ∈ `{ 'ACCEPTED', 'PREPARING', 'READY' }`.
   - `order.paymentStatus` ∈ `{ 'UNPAID', 'FAILED' }`.
4. Server uses authoritative `order.totalMinor` (any client-sent `amount`/`price`/`status` is ignored).
5. Inside `prisma.$transaction` with conditional guard `WHERE id = :id AND paymentStatus IN ('UNPAID', 'FAILED')`:
   - `outcome === 'SUCCESS'`: sets `paymentStatus = 'PAID'`, `paidAt = now()`, and server-generated `paymentReference = "SIM-" + order.id + "-" + <random/hex>`.
   - `outcome === 'FAIL'`: sets `paymentStatus = 'FAILED'` (order status unchanged; retry remains allowed).
6. Once `PAID`, `OrderDetail` displays a printable digital counter pickup receipt (`order.id`, `paymentReference`, `paidAt`, `totalMinor`, items).

## 2. Validation, Concurrency & Error Responses
- Unauthenticated → `401`; `OPERATOR` → `403`; other customer → `404`.
- Non-integer `:id` → `400 Invalid order ID` (`NFR-07`); invalid `outcome` → `400 Invalid payment outcome`.
- Ineligible order status (`PLACED`, `CANCELLED`, `REJECTED`, `COMPLETED`) or already `PAID` (including concurrent double-click) → `409 Conflict`, DB unchanged.

## 3. API Definitions
- `POST /api/orders/:id/pay` (`CUSTOMER` owner) → Body `{ "outcome": "SUCCESS" | "FAIL" }` → `200 OK`: `{ "order": Order }`.
- Order payloads (`GET /api/orders`, `GET /api/orders/:id`, `GET /api/operator/orders`) include `paymentStatus`, `paidAt`, `paymentReference`.

## 4. UI & Data Layer
- **UI:** Customer Order Detail renders a clearly labelled **"Pay (Simulated Counter Payment)"** control (with Success / Simulate Failure options) only when eligible (`ACCEPTED|PREPARING|READY` and `UNPAID|FAILED`), a `paymentStatus` badge (`UNPAID` / `PAID` / `FAILED`), busy state to prevent double submit, and the Digital Counter Receipt block when `PAID`.
- **Data:** `Order` adds `paymentStatus` (`UNPAID` default, `PAID`, `FAILED`), `paidAt DateTime?`, `paymentReference String?`.

## 5. Numbered Acceptance Criteria
- **AC-34 (`FR-11`, `BR-13`):** Owner triggers simulated `SUCCESS` on eligible order → `200`, `paymentStatus = PAID`, `paidAt` and `paymentReference` persisted, counter receipt shown.
- **AC-35 (`BR-13`):** Paying on `PLACED`, `CANCELLED`, `REJECTED`, `COMPLETED`, or already `PAID` order returns `409 Conflict` unchanged; client `amount`/`status` fields are ignored.
- **AC-36 (`NFR-01`, `BR-05`):** Other customer's pay → `404`; operator → `403`; unauthenticated → `401`.
- **AC-37 (`FR-11`, `BR-13`):** Simulated `FAIL` sets `paymentStatus = FAILED` without altering order status, and subsequent retry with `SUCCESS` transitions to `PAID`.
- **AC-38 (`FR-11`):** Payment UI renders Pay control only on eligible orders, disables during submit, and displays payment badge + digital receipt.

## 6. Revision Log
| Date | Commit | Author | Reason |
|---|---|---|---|
| 2026-12-10 | Initial D2-03 | Cl (`@ClemDelGh`) | Baseline Sprint 2 contract for `F-09`. |
