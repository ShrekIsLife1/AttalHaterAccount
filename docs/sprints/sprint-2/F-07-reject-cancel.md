# Feature Contract: F-07 — Order Cancellation & Rejection with Stock Rollback

**Sprint:** Sprint 2
**Feature ID:** F-07
**Primary Actors:** Customer (cancel), Operator (reject)
**Linked Requirements:** `FR-09`, `BR-10`, `BR-11`, `NFR-01`, `NFR-07`
**Planned Acceptance Criteria:** `AC-25`–`AC-29`

---

## 1. Feature SDS & Business Workflow
1. **Customer Cancel (`POST /api/orders/:id/cancel`):**
   - Customer must own the order (`order.customerId === session.userId`; other customer's order → `404`, `BR-05`).
   - Allowed **only** while `status === 'PLACED'` and `paymentStatus !== 'PAID'` (`BR-10`, `BR-13`).
   - Inside a single `prisma.$transaction`: conditional update `WHERE id = :id AND status = 'PLACED'` → `CANCELLED`, set `cancelledAt = now()`, increment `Product.stockQuantity += item.quantity` for every `OrderItem` (even if `Product.isActive === false`), and append `OrderStatusHistory`.
2. **Operator Reject (`POST /api/operator/orders/:id/reject`):**
   - Operator role required (`CUSTOMER` → `403`).
   - Body `{ "reason": string }`: trimmed length `1..200` chars required (`400` if missing/blank/>200).
   - Allowed while `status` is `'PLACED'` or `'ACCEPTED'` (`BR-10`).
   - Inside a single `prisma.$transaction`: conditional update `WHERE id = :id AND status IN ('PLACED', 'ACCEPTED')` → `REJECTED`, set `rejectionReason`, `rejectedAt = now()`, `rejectedByOperatorId = session.userId`, restore stock for every `OrderItem`, and append `OrderStatusHistory`.

## 2. Validation, Concurrency & Error Responses
- Non-integer `:id` → `400 Invalid order ID` (`NFR-07`).
- Order not found or owned by another customer → `404 Order not found`.
- Invalid status transition (already `CANCELLED`, `REJECTED`, `PREPARING`, `READY`, `COMPLETED`, or `PAID` on cancel) → `409 Conflict`, DB unchanged.
- Concurrent `accept` vs `cancel` (`Promise.all`): conditional `WHERE status = 'PLACED'` guarantees exactly one succeeds (`200`) and the other receives `409 Conflict` with consistent stock.

## 3. API Definitions
- `POST /api/orders/:id/cancel` (`CUSTOMER`, owner) → `200 OK`: `{ "order": Order }`.
- `POST /api/operator/orders/:id/reject` (`OPERATOR`) → Body `{ "reason": string }` → `200 OK`: `{ "order": Order }`.

## 4. UI & Data Layer
- **UI:** Customer Order Detail shows "Cancel Order" button with confirmation dialog **only** when `status === 'PLACED'`. Operator Queue/Orders shows "Reject" button with required reason modal on `PLACED`/`ACCEPTED`. Customer views display `REJECTED`/`CANCELLED` badge and `rejectionReason`.
- **Data:** `Order` adds `cancelledAt`, `rejectionReason`, `rejectedAt`, `rejectedByOperatorId`; `OrderStatusHistory` records `fromStatus`, `toStatus`, `changedByUserId`, `reason`, `createdAt`.

## 5. Numbered Acceptance Criteria
- **AC-25 (`FR-09`, `BR-10`, `BR-11`):** Operator rejects `PLACED`/`ACCEPTED` order with valid reason → `REJECTED`, reason stored, stock restored atomically, history appended.
- **AC-26 (`FR-09`, `BR-10`, `BR-11`):** Customer cancels own `PLACED` order → `CANCELLED`, stock restored atomically (even for deactivated products), history appended.
- **AC-27 (`BR-10`, `BR-11`):** Blank/overlong reject reason → `400`; invalid transitions & concurrent `accept` vs `cancel` → `409` with no double stock restoration.
- **AC-28 (`NFR-01`, `BR-05`):** Other customer's cancel → `404`; customer calling reject → `403`; unauthenticated → `401`.
- **AC-29 (`FR-09`):** UI shows Cancel only on `PLACED`, Reject reason dialog with validation, and displays `rejectionReason` to customer.

## 6. Revision Log
| Date | Commit | Author | Reason |
|---|---|---|---|
| 2026-12-10 | Initial D2-03 | Cl (`@ClemDelGh`) | Baseline Sprint 2 contract for `F-07`. |
