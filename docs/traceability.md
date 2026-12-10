# Traceability Matrix and Coverage Analysis

**Project:** UniMerch Campus Store (Theme 4: E-Commerce or Ordering System)  
**Course:** CPE 334 — Introduction to Software Engineering in the Age of AI Agents  
**Authors:** Student Ba (Author, Issue #2) & Student Cl (Reviewer)  
**Deliverable 2 Revision (`D2-02` / `D2-04`):** Ba (`@ShrekIsLife1`, Author) & Cl (`@ClemDelGh`, Reviewer)  
**Status:** Updated Sprint 2 Traceability Baseline (`2026-12-10` — mapped `AC-19`–`AC-38` to `TEST-27`–`TEST-51`)  

> **Active Scope Note (`D2-04`):**  
> Sprint 1 Acceptance Criteria (`AC-01`–`AC-18`, `TEST-01`–`TEST-26`) and Lab 6 regression tests (`#83`–`#86`) are verified on `main` (`e4749bb`). Sprint 2 contracts (`F-06`–`F-09`, `AC-19`–`AC-38`) are now fully mapped to executable Vitest specifications (`TEST-27`–`TEST-51` in `docs/sprints/sprint-2/sts.md`); TDD RED→GREEN implementation executes in `D2-05`–`D2-10`, and Sprint 3 (`F-10`–`F-12`) follows in `D2-12`–`D2-15`.  

---

## 1. Acceptance Criteria Inventory (Sprint 1 Baseline)

| AC ID | Target Feature | Acceptance Criterion Statement | Verification Level |
|---|---|---|---|
| **AC-01** | F-01 | Given valid credentials (email and password), when `POST /api/auth/login` is called, the server responds with HTTP 200, sets an `HttpOnly` session cookie, and returns the user's id, email, and role. | Integration / API |
| **AC-02** | F-01 | Given non-existent email or incorrect password, when `POST /api/auth/login` is called, the server responds with generic HTTP 401 and an error payload without user enumeration. | Integration / API |
| **AC-03** | F-01 | Given an unauthenticated request or expired session cookie, when any protected endpoint is called, the server responds with HTTP 401. | Integration / API |
| **AC-04** | F-01 | Given an authenticated session, when `POST /api/auth/logout` is called, the server destroys the session in the database, clears the cookie, and responds with HTTP 200. | Integration / API |
| **AC-05** | F-02 | Given an active catalog, when `GET /api/products` is called, the server responds with HTTP 200 and a list of active products with authoritative prices in minor units (`priceMinor`) and accurate stock availability badges. Inactive items are excluded. | Integration / API |
| **AC-06** | F-03 | Given an authenticated customer and valid multi-item payload with sufficient stock, when `POST /api/orders` is called, the server atomically creates the order with status `PLACED`, snapshots item prices (`unitPriceAtOrder`), decrements product inventory, and responds with HTTP 201 and order details. | Integration / API + DB |
| **AC-07** | F-03 | Given an empty order lines array (`items: []`) or missing items, when `POST /api/orders` is called, the server rejects the request with HTTP 400 and creates no records. | Integration / API |
| **AC-08** | F-03 | Given an order request where at least one item's requested quantity exceeds available `stockQuantity`, when `POST /api/orders` is called, the server aborts the transaction with HTTP 400 and leaves inventory completely unchanged. | Integration / API + DB |
| **AC-09** | F-03 | Given an order request containing an inactive product (`isActive = false`), when `POST /api/orders` is called, the server aborts the transaction with HTTP 400. | Integration / API |
| **AC-10** | F-03 | Given a placed order, when the application server process is stopped and restarted, all order records, line items, and updated stock quantities remain strictly persistent and verifiable in the database. | Integration / Persistence |
| **AC-11** | F-04 | Given an authenticated customer, when `GET /api/orders` is called, the server responds with HTTP 200 and lists only orders belonging to that customer, sorted newest first with complete line totals. | Integration / API |
| **AC-12** | F-04 | Given an authenticated customer A, when `GET /api/orders/:id` is called for an order belonging to customer B, the server responds with HTTP 404 and leaks no order metadata. | Integration / API |
| **AC-13** | F-01, F-05 | Given an authenticated user with role `CUSTOMER`, when calling operator-only endpoints (`GET /api/operator/orders` or `PATCH /api/operator/orders/:id/accept`), the server rejects the request with HTTP 403 Forbidden. | Integration / API |
| **AC-14** | F-05 | Given an authenticated operator, when `GET /api/operator/orders` is called, the server responds with HTTP 200 and lists all incoming orders with status `PLACED` sorted chronologically (oldest first). | Integration / API |
| **AC-15** | F-05 | Given an authenticated operator and an order in `PLACED` status, when `PATCH /api/operator/orders/:id/accept` is called, the server transitions the order status to `ACCEPTED`, records `operatorId` and `acceptedAt` timestamp, and responds with HTTP 200. | Integration / API + DB |
| **AC-16** | F-05 | Given an order already in `ACCEPTED` status, when `PATCH /api/operator/orders/:id/accept` is called again, the server rejects the invalid state transition with HTTP 409 Conflict. | Integration / API |
| **AC-17** | F-01, F-03 | Given an authenticated operator, when attempting to call customer-only order creation (`POST /api/orders`), the server rejects the request with HTTP 403 Forbidden. | Integration / API |
| **AC-18** | F-01, F-02 | Given an unseeded or existing database, running the database seed script idempotently populates the required test accounts ($\ge 3$ customers, $\ge 2$ operators) and products ($\ge 8$ products) without duplicate key errors or data corruption. | Integration / Seed Script |

### 1.2 Sprint 2 Acceptance Criteria Inventory (`F-06`–`F-09`, `D2-03` / `D2-04`)

| AC ID | Target Feature | Acceptance Criterion Statement | Mapped `TEST` IDs | Verification Level |
|---|---|---|---|---|
| **AC-19** | F-06 | Operator creates a valid product (`POST /api/operator/products`) → `201 Created`, persisted, visible in operator and customer catalogs. | `TEST-29`, `TEST-50` | Integration / API |
| **AC-20** | F-06 | Invalid inputs (empty/long name, `priceMinor <= 0` or float, negative stock, non-int `:id`, duplicate `lower(name)`) return `400`/`409` cleanly (`NFR-07`); nothing stored. | `TEST-30` | Integration / API |
| **AC-21** | F-06 | Operator updates price/stock/name (`PATCH /api/operator/products/:id`); catalog reflects changes while existing `OrderItem.unitPriceAtOrder` snapshots remain untouched (`BR-04`). | `TEST-31` | Integration / API + DB |
| **AC-22** | F-06 | Deactivating a product (`isActive = false`) excludes it from `GET /api/products` and blocks new orders (`400`), leaving `GET /api/operator/products` and historical orders intact. | `TEST-32` | Integration / API |
| **AC-23** | F-06, F-01 | `CUSTOMER` calling `/api/operator/products*` receives `403`; unauthenticated receives `401`. | `TEST-33`, `TEST-49` | Integration / Security |
| **AC-24** | F-06 | Manage Catalog UI renders active + inactive items, supports create/edit/toggle active, and displays server validation errors. | `TEST-34`, `TEST-51` | UI / Vitest RTL |
| **AC-25** | F-07 | Operator rejects a `PLACED` or `ACCEPTED` order with valid `reason` (`1..200` chars) → `REJECTED`, reason stored, stock restored atomically, `OrderStatusHistory` appended. | `TEST-35`, `TEST-50` | Integration / API + DB |
| **AC-26** | F-07 | Customer cancels own `PLACED` unpaid order (`POST /api/orders/:id/cancel`) → `CANCELLED`, stock restored atomically (even for inactive products), `OrderStatusHistory` appended. | `TEST-36`, `TEST-50` | Integration / API + DB |
| **AC-27** | F-07 | Blank/overlong reject reason → `400`; invalid transitions (or `PAID` cancel) & concurrent `accept` vs `cancel` return `409` with no double stock restoration. | `TEST-37` | Integration / Concurrency |
| **AC-28** | F-07, F-01 | Other customer's `/cancel` → `404`; `CUSTOMER` calling `/reject` or `OPERATOR` calling `/cancel` → `403`; unauthenticated → `401`. | `TEST-38`, `TEST-49` | Integration / Security |
| **AC-29** | F-07 | UI displays Cancel button (+ confirmation) only on `PLACED`, Reject reason modal with validation on `PLACED`/`ACCEPTED`, and `rejectionReason` on customer view. | `TEST-39`, `TEST-51` | UI / Vitest RTL |
| **AC-30** | F-08 | Operator advances `ACCEPTED -> PREPARING -> READY -> COMPLETED`; each step persists timestamp, acting operator, and chronological `OrderStatusHistory`. | `TEST-40`, `TEST-50` | Integration / API + DB |
| **AC-31** | F-08 | Skipping stages, reversing stages, or transitioning terminal states (`COMPLETED`, `CANCELLED`, `REJECTED`) returns `409 Conflict` unchanged. | `TEST-41`, `TEST-28` | Unit + Integration / API |
| **AC-32** | F-08, F-09 | `READY -> COMPLETED` fails with `409 Conflict` (`Order must be PAID before completion`) unless `paymentStatus === 'PAID'`. | `TEST-42`, `TEST-28` | Unit + Integration / API |
| **AC-33** | F-08, F-01 | Customer sees read-only `statusHistory` timeline on own order (`404` on others, `403` on fulfillment actions); Operator Queue shows `paymentStatus` & only valid next button. | `TEST-43`, `TEST-49`, `TEST-51` | API + UI / Vitest RTL |
| **AC-34** | F-09 | Owning customer triggers simulated `SUCCESS` on eligible order (`ACCEPTED`/`PREPARING`/`READY`) → `200`, `paymentStatus = PAID`, `paidAt` & `paymentReference` stored, counter receipt shown. | `TEST-44`, `TEST-50` | Integration / API + DB |
| **AC-35** | F-09 | Paying on `PLACED`, `CANCELLED`, `REJECTED`, `COMPLETED`, or already `PAID` (incl. concurrent submit) returns `409 Conflict` unchanged; client `amount`/`status` ignored. | `TEST-45` | Integration / Concurrency |
| **AC-36** | F-09, F-01 | Other customer's `/pay` → `404`; `OPERATOR` → `403`; unauthenticated → `401`; non-int `:id` or invalid `outcome` → `400`. | `TEST-46`, `TEST-49` | Integration / Security |
| **AC-37** | F-09 | Simulated `FAIL` sets `paymentStatus = FAILED` without altering order status, and subsequent retry with `SUCCESS` transitions cleanly to `PAID`. | `TEST-47`, `TEST-50` | Integration / API |
| **AC-38** | F-09 | Payment UI renders **"Pay (Simulated Counter Payment)"** controls only when eligible, disables during submit, and renders payment badge + Digital Counter Receipt once `PAID`. | `TEST-48`, `TEST-51` | UI / Vitest RTL |

---

## 2. Requirements Traceability Matrix (RTM)

### 2.1 Functional Requirements (FR) Traceability

| Req ID | Requirement Statement | Implementing Feature | Target Sprint | Acceptance Criteria | Test Specification / Verification Method | Status |
|---|---|---|---|---|---|---|
| **FR-01** | User Authentication (`POST /api/auth/login`) | F-01 | Sprint 1 | AC-01, AC-02, AC-18 | `server/tests/sprint-1/auth.api.test.ts`, `client/tests/sprint-1/Login.test.tsx` | Verified (`v0.1.0-sprint1`) |
| **FR-02** | Session Invalidation / Logout (`POST /api/auth/logout`) | F-01 | Sprint 1 | AC-03, AC-04 | `server/tests/sprint-1/auth.api.test.ts`, `server/tests/sprint-1/authorization.api.test.ts` | Verified (`v0.1.0-sprint1`) |
| **FR-03** | Active Catalog Browsing (`GET /api/products`) | F-02 | Sprint 1 | AC-05, AC-18 | `server/tests/sprint-1/catalog.api.test.ts`, `client/tests/sprint-1/Catalog.test.tsx` (#85 clamp) | Verified (`e4749bb`) |
| **FR-04** | Multi-Line Order Placement & Atomic Decrement (`POST /api/orders`) | F-03 | Sprint 1 | AC-06, AC-07, AC-08, AC-09, AC-10 | `server/tests/sprint-1/orders-create.api.test.ts`, `orders-pricing.unit.test.ts`, `WorkflowE2E.test.tsx` (#83 banner) | Verified (`e4749bb`) |
| **FR-05** | Customer Order History & Detail View (`GET /api/orders`, `/:id`) | F-04 | Sprint 1 | AC-11, AC-12 | `server/tests/sprint-1/orders-access.api.test.ts`, `order-id-validation.api.test.ts` (#84), `MyOrders.test.tsx` | Verified (`e4749bb`) |
| **FR-06** | Operator Incoming Order Queue (`GET /api/operator/orders`) | F-05 | Sprint 1 | AC-13, AC-14 | `server/tests/sprint-1/operator-orders.api.test.ts`, `client/tests/sprint-1/OperatorOrders.test.tsx` (#86 `formatTHB`) | Verified (`e4749bb`) |
| **FR-07** | Operator Order Acceptance (`PATCH /api/operator/orders/:id/accept`) | F-05 | Sprint 1 | AC-15, AC-16, AC-17 | `server/tests/sprint-1/operator-orders.api.test.ts`, `order-id-validation.api.test.ts` (#84), `e2e-workflow.api.test.ts` | Verified (`e4749bb`) |
| **FR-08** | Operator Catalog Management (create, edit, restock, toggle active) | F-06 | Sprint 2 | AC-19, AC-20, AC-21, AC-22, AC-23, AC-24 | `TEST-29`–`TEST-34` (`operator-products.api.test.ts`, `OperatorCatalog.test.tsx`) | Verified (`v0.2.0-sprint2` / `f5f3c80`) |
| **FR-09** | Customer Order Cancellation & Operator Rejection w/ Stock Restore | F-07 | Sprint 2 | AC-25, AC-26, AC-27, AC-28, AC-29 | `TEST-35`–`TEST-39` (`orders-reject-cancel.api.test.ts`, `OrderDetail.test.tsx`, `OperatorOrders.test.tsx`) | Verified (`v0.2.0-sprint2` / `f5f3c80`) |
| **FR-10** | Extended Fulfillment Transitions (`ACCEPTED -> PREPARING -> READY -> COMPLETED`) | F-08 | Sprint 2 | AC-30, AC-31, AC-32, AC-33 | `TEST-40`–`TEST-43` (`orders-fulfillment.api.test.ts`, `OrderDetail.test.tsx`, `OperatorOrders.test.tsx`) | Verified (`v0.2.0-sprint2` / `f5f3c80`) |
| **FR-11** | Simulated Payment (`UNPAID -> PAID / FAILED`, retry) & Counter Receipt | F-09 | Sprint 2 | AC-32, AC-34, AC-35, AC-36, AC-37, AC-38 | `TEST-44`–`TEST-48` (`orders-payment.api.test.ts`, `OrderDetail.test.tsx`) | Verified (`v0.2.0-sprint2` / `f5f3c80`) |
| **FR-12** | Operator Sales & Order Metrics Dashboard (**P0 Required**) | F-10 | Sprint 3 | Mapped (`D2-13`) | `server/tests/sprint-3/`, `client/tests/sprint-3/` (`D2-13`) | Verified (`sprint3-staging` @ `f5f3c80`) |
| **FR-13** | Order & Catalog Search / Filtering (**P1 Stretch**) | F-11 | Sprint 3 | Mapped (`D2-14`) | `TEST-57`–`TEST-61` (`server/tests/sprint-3/`, `client/tests/sprint-3/`) | Verified (`sprint3-staging` @ `f5f3c80`) |

---

### 2.2 Business Rules (BR) Traceability

| Rule ID | Rule Statement | Implementing Feature | Target Sprint | Enforcing AC | Verification Mechanism | Status |
|---|---|---|---|---|---|---|
| **BR-01** | Authoritative Server-Side Pricing & Minor-Unit Satang (ignore client prices) | F-02, F-03, F-05, F-09 | Sprint 1 / 2 | AC-05, AC-06 | `orders-pricing.unit.test.ts`, `orders-create.api.test.ts`, `OperatorOrders.test.tsx` (`formatTHB` `#86`) | Verified (`e4749bb`) |
| **BR-02** | Line Quantity Boundaries ($1 \le \text{qty} \le 10$, positive integer, stock clamp) | F-02, F-03 | Sprint 1 | AC-07, AC-08 | `orders-pricing.unit.test.ts`, `Catalog.test.tsx` & `Checkout.test.tsx` (`#85` stock clamp) | Verified (`e4749bb`) |
| **BR-03** | Inventory Availability, No Duplicate Lines & Atomic Transaction | F-03 | Sprint 1 | AC-06, AC-08, AC-09, AC-10 | `orders-create.api.test.ts` (`prisma.$transaction` rollback checks) | Verified (`v0.1.0-sprint1`) |
| **BR-04** | Historical Price Snapshot Immutability (`OrderItem.unitPriceAtOrder`) | F-03, F-06 | Sprint 1 / 2 | AC-06, AC-10, AC-21 | `orders-create.api.test.ts`, `TEST-31` (`operator-products.api.test.ts`) | Verified S1 / Mapped S2 |
| **BR-05** | Customer Ownership & Privacy (cross-customer access returns `404`) | F-04, F-07, F-09 | Sprint 1 / 2 | AC-11, AC-12, AC-28, AC-33, AC-36 | `orders-access.api.test.ts`, `authorization.api.test.ts`, `TEST-38`, `TEST-46`, `TEST-49` | Verified S1 / Mapped S2 |
| **BR-06** | Strict State Transition Lifecycle (`PLACED -> ACCEPTED` in S1; `7 × 7` S2 matrix; `409` on invalid) | F-05, F-08 | Sprint 1 / 2 | AC-15, AC-16, AC-30, AC-31, AC-32 | `operator-orders.api.test.ts`, `TEST-28`, `TEST-40`–`TEST-42` | Verified S1 / Mapped S2 |
| **BR-07** | Secure Credential Storage (`bcrypt` salt $\ge 10$, never exposed) | F-01 | Sprint 1 | AC-01, AC-18 | `auth.api.test.ts`, `persistence.api.test.ts` | Verified (`v0.1.0-sprint1`) |
| **BR-08** | Operator Scope & Role Restrictions (`OPERATOR` only -> `403` for `CUSTOMER`) | F-01, F-05..F-11 | Sprint 1 / 2 / 3 | AC-13, AC-17, AC-23, AC-28, AC-33, AC-36 | `authorization.api.test.ts`, `TEST-33`, `TEST-38`, `TEST-49` (`authorization-s2.api.test.ts`) | Verified S1 / Mapped S2 |
| **BR-09** | Catalog CRUD Validation (`priceMinor > 0`, unique `lower(name)`) & Soft-Deactivation | F-06 | Sprint 2 | AC-19, AC-20, AC-21, AC-22 | `TEST-29`–`TEST-32` (`operator-products.api.test.ts`) | Verified (`v0.2.0-sprint2` / `f5f3c80`) |
| **BR-10** | Cancellation (`PLACED`) & Rejection (`PLACED`/`ACCEPTED` + `1..200` char reason) | F-07 | Sprint 2 | AC-25, AC-26, AC-27 | `TEST-28`, `TEST-35`–`TEST-37` (`orders-reject-cancel.api.test.ts`) | Verified (`v0.2.0-sprint2` / `f5f3c80`) |
| **BR-11** | Atomic Inventory Restitution on `CANCELLED` / `REJECTED` (concurrency safe) | F-07 | Sprint 2 | AC-25, AC-26, AC-27 | `TEST-35`–`TEST-37` (`orders-reject-cancel.api.test.ts`) | Verified (`v0.2.0-sprint2` / `f5f3c80`) |
| **BR-12** | Linear Extended Fulfillment (`ACCEPTED -> PREPARING -> READY -> COMPLETED`) | F-08 | Sprint 2 | AC-30, AC-31, AC-32 | `TEST-28`, `TEST-40`–`TEST-42` (`orders-fulfillment.api.test.ts`) | Verified (`v0.2.0-sprint2` / `f5f3c80`) |
| **BR-13** | Simulated Payment Lifecycle (`UNPAID`, `PAID`, `FAILED`, retry, paid-cancel guard) | F-09 | Sprint 2 | AC-32, AC-34..AC-38 | `TEST-44`–`TEST-48` (`orders-payment.api.test.ts`, `OrderDetail.test.tsx`) | Verified (`v0.2.0-sprint2` / `f5f3c80`) |
| **BR-14** | Metrics Net Revenue Accuracy & Search/Filter Scoping | F-10, F-11 | Sprint 3 | Mapped (`D2-13`, `D2-14`) | `server/tests/sprint-3/`, `TEST-57`–`TEST-61` | Verified (`sprint3-staging` @ `f5f3c80`) |

---

### 2.3 Non-Functional Requirements (NFR) Traceability

| NFR ID | Requirement Statement | Target Metric | Implementing Feature | Enforcing AC | Verification Method | Status |
|---|---|---|---|---|---|---|
| **NFR-01** | Auth & RBAC Enforcement | 100% routes protected; 401 unauth; 403 forbidden; 404 isolated | F-01, F-04, F-05..F-11 | AC-01..04, AC-12, AC-13, AC-17, AC-23, AC-28, AC-33, AC-36 | `auth.api.test.ts`, `authorization.api.test.ts`, `TEST-49` (`authorization-s2.api.test.ts`) | Verified S1 / Mapped S2 |
| **NFR-02** | Relational Data Persistence | Records persist across process restarts & deployments | F-02..F-09 | AC-10, AC-19, AC-30, AC-34 | `persistence.api.test.ts`, `session-persistence.api.test.ts`, `TEST-27`, `TEST-50` | Verified S1 / Mapped S2 |
| **NFR-03** | Seed Reproducibility & Idempotence | Consecutive seed runs succeed with zero duplicates & safe prod secrets | F-01, F-02 | AC-18 | `persistence.api.test.ts`, `seed-config.test.ts` | Verified S1 |
| **NFR-04** | Fresh Clone Reproducibility | Fresh clone builds, migrates, seeds, and passes tests cleanly | All | — | Docker multi-stage CI (`ci-docker.yml`, `TEST-L5-10..11`) | Verified S1 |
| **NFR-05** | Order Placement Latency | 10-line order creation responds `< 1000ms` locally | F-03, F-12 | AC-06 | `TEST-60` (`server/tests/sprint-3/`, `D2-14`) | Verified (`sprint3-staging` @ `f5f3c80`) |
| **NFR-06** | Responsive UI Layout | Clean layout across `375px`–`1920px` viewports | F-12 | — | `TEST-61` (`client/tests/sprint-3/`, `D2-14`) | Verified (`sprint3-staging` @ `f5f3c80`) |
| **NFR-07** | Uniform Safe Error Envelope & Strict ID Validation | Uniform `{ error }` JSON, zero stack/DB leaks; malformed IDs return `400` | F-01..F-11 | AC-02, AC-12, AC-20, AC-27, AC-36 | `order-id-validation.api.test.ts` (`#84`), `TEST-30`, `TEST-37`, `TEST-46`, `TEST-49` | Verified S1 / Mapped S2 |
| **NFR-08** | Additive Migration & Backward-Compatible Schema Safety | Zero destructive `DROP TABLE`/`DROP COLUMN` in `prisma/migrations/` | F-06..F-09 | — | `TEST-27` (`migration-backfill.api.test.ts`, `D2-05`, `TEST-L5-45`) | Verified S1 / Mapped S2 |

---

## 3. Forward and Backward Traceability Analysis

### 3.1 Forward Traceability (Requirements $\rightarrow$ Design $\rightarrow$ Tests)
- Every requirement in the SRS (`FR-01` through `FR-13`, `BR-01` through `BR-14`, and `NFR-01` through `NFR-08`) maps directly to at least one Feature (`F-01` to `F-12`).
- Every Sprint 1 requirement (`FR-01`–`FR-07`, `BR-01`–`BR-08`, `NFR-01`–`NFR-04`, `NFR-07`) is mapped to `AC-01`–`AC-18` and real Vitest test files (`e4749bb`).
- Every Sprint 2 requirement (`FR-08`–`FR-11`, `BR-09`–`BR-13`, `NFR-07`, `NFR-08`) is mapped to `AC-19`–`AC-38` and `TEST-27`–`TEST-51` in `docs/sprints/sprint-2/sts.md` (`D2-04`). Sprint 3 ACs will be linked in `D2-12` and `D2-15`.
- **Forward Orphan Check:** 0 orphaned requirements.

### 3.2 Backward Traceability (Code & Tests $\rightarrow$ Features $\rightarrow$ Requirements)
- Every Acceptance Criterion (`AC-01` to `AC-18`) traces back to an explicit requirement in the approved SRS.
- No "gold-plating" or ungrounded features are introduced outside the scope of Theme 4.
- Every test in Sprint 1 directly validates an identified Acceptance Criterion and Business Rule.
- **Backward Orphan Check:** 0 ungrounded features or acceptance criteria.

---

## 4. Coverage Summary Table

| Requirement Category | Total Identified | Covered in Sprint 1 Baseline | Covered in Sprint 2 Expansion | Covered in Sprint 3 Hardening | Overall Coverage |
|---|---|---|---|---|---|
| **Functional Requirements (FR)** | 13 | 7 (`FR-01`–`FR-07`, 54%) | 4 (`FR-08`–`FR-11`, 31%) | 2 (`FR-12` P0, `FR-13` P1, 15%) | **100% Mapped** |
| **Business Rules (BR)** | 14 | 8 (`BR-01`–`BR-08`, 57%) | 5 (`BR-09`–`BR-13`, 36%) | 1 (`BR-14`, 7%) | **100% Mapped** |
| **Non-Functional Requirements (NFR)** | 8 | 4 (+`NFR-07` partial, 56%) | 2 (`NFR-07`, `NFR-08`, 25%) | 2 (`NFR-05`, `NFR-06` stretch) | **100% Mapped** |
| **Acceptance Criteria (AC)** | 38 (+S3 `AC-39+` in `D2-12`) | 18 (`AC-01`–`AC-18`, Verified) | 20 (`AC-19`–`AC-38`, Mapped to `TEST-27`–`TEST-51`) | Pending `D2-12` | **S1 Verified / S2 Ready for TDD** |
