# Feature Contract: F-08 — Extended Fulfillment Lifecycle

**Sprint:** Sprint 2
**Feature ID:** F-08
**Primary Actors:** Operator (advance), Customer (read-only timeline)
**Linked Requirements:** `FR-10`, `BR-12`, `NFR-01`, `NFR-07`
**Planned Acceptance Criteria:** `AC-30`–`AC-33`

---

## 1. Feature SDS & Business Workflow
1. Linear post-acceptance progression: `ACCEPTED -> PREPARING -> READY -> COMPLETED` (`BR-12`).
2. Operator triggers:
   - `POST /api/operator/orders/:id/prepare` (`ACCEPTED -> PREPARING`)
   - `POST /api/operator/orders/:id/ready` (`PREPARING -> READY`)
   - `POST /api/operator/orders/:id/complete` (`READY -> COMPLETED`, **requires `paymentStatus === 'PAID'`**)
3. Each transition runs inside `prisma.$transaction` with a conditional status guard (`WHERE id = :id AND status = <expected>`) and appends an `OrderStatusHistory` row (`fromStatus`, `toStatus`, `changedByUserId`, `createdAt`).
4. `GET /api/orders/:id` (owner customer or operator) returns `statusHistory` ordered chronologically (`createdAt ASC`).

## 2. Validation, Cross-Feature Rules & Error Responses
- Unauthenticated → `401`; `CUSTOMER` calling `prepare|ready|complete` → `403`; other customer on `GET /api/orders/:id` → `404`.
- Non-integer `:id` → `400 Invalid order ID` (`NFR-07`).
- Skipping steps, reversing steps, or transitioning terminal orders (`COMPLETED`, `CANCELLED`, `REJECTED`) → `409 Conflict`.
- Calling `complete` when `paymentStatus !== 'PAID'` → `409 Conflict` (`{ "error": "Order must be PAID before completion" }`).

## 3. API Definitions
- `POST /api/operator/orders/:id/prepare` (`OPERATOR`) → `200 OK`: `{ "order": Order }`.
- `POST /api/operator/orders/:id/ready` (`OPERATOR`) → `200 OK`: `{ "order": Order }`.
- `POST /api/operator/orders/:id/complete` (`OPERATOR`) → `200 OK`: `{ "order": Order }`.
- `GET /api/orders/:id` (`CUSTOMER` owner / `OPERATOR`) → `200 OK`: `{ "order": { ..., "statusHistory": OrderStatusHistory[] } }`.

## 4. UI & Data Layer
- **UI:** Operator Orders view shows active orders (`PLACED`, `ACCEPTED`, `PREPARING`, `READY`, `COMPLETED`) with `paymentStatus` badge and **only** the single valid next action button (`Accept`, `Start Preparing`, `Mark Ready`, `Complete`). Customer Order Detail renders a read-only `statusHistory` timeline with timestamps.
- **Data:** `OrderStatusHistory` table + `OrderStatus` enum extended with `PREPARING`, `READY`, `COMPLETED`, `REJECTED`, `CANCELLED`.

## 5. Numbered Acceptance Criteria
- **AC-30 (`FR-10`, `BR-12`):** Operator advances `ACCEPTED -> PREPARING -> READY -> COMPLETED`; each step persists timestamp, actor, and `OrderStatusHistory`.
- **AC-31 (`BR-12`):** Skipping, reversing, or transitioning terminal states returns `409 Conflict` with DB state unchanged.
- **AC-32 (`FR-10`, `FR-11`):** `READY -> COMPLETED` is rejected with `409 Conflict` unless `paymentStatus === 'PAID'`.
- **AC-33 (`FR-10`, `NFR-01`):** Customer views read-only timeline on own order (`404` on others) and cannot trigger fulfillment endpoints (`403`).

## 6. Revision Log
| Date | Commit | Author | Reason |
|---|---|---|---|
| 2026-12-10 | Initial D2-03 | Cl (`@ClemDelGh`) | Baseline Sprint 2 contract for `F-08`. |
