# Traceability Matrix and Coverage Analysis

**Project:** UniMerch Campus Store (Theme 4: E-Commerce or Ordering System)  
**Course:** CPE 334 — Introduction to Software Engineering in the Age of AI Agents  
**Authors:** Student Ba (Author, Issue #2) & Student Cl (Reviewer)  
**Deliverable 2 Revision (`D2-02`):** Ba (`@ShrekIsLife1`, Author) & Cl (`@ClemDelGh`, Reviewer)  
**Status:** Updated Deliverable 2 Baseline (`2026-12-10` — synced with `docs/srs.md` & `docs/change-register.md`)  

> **Active Scope Note (`D2-02`):**  
> Sprint 1 Acceptance Criteria (`AC-01`–`AC-18`) and Lab 6 defect regression tests (`#83`–`#86`) are implemented and passing on `main` (`e4749bb`). Canonical requirement IDs (`FR-01`–`FR-13`, `BR-01`–`BR-14`, `NFR-01`–`NFR-08`) are reconciled below with `docs/srs.md`; Sprint 2 (`AC-19+` for `F-06`–`F-09`) and Sprint 3 (`F-10`–`F-12`) concrete test mappings will be filled during `D2-04`..`D2-15`.  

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
| **FR-08** | Operator Catalog Management (create, edit, restock, toggle active) | F-06 | Sprint 2 | Reserved `AC-19+` (`D2-04`) | Planned Sprint 2 (`server/tests/sprint-2/`, `client/tests/sprint-2/`) | Planned (`D2-06`) |
| **FR-09** | Customer Order Cancellation & Operator Rejection w/ Stock Restore | F-07 | Sprint 2 | Reserved `AC-19+` (`D2-04`) | Planned Sprint 2 (`server/tests/sprint-2/`, `client/tests/sprint-2/`) | Planned (`D2-07`) |
| **FR-10** | Extended Fulfillment Transitions (`ACCEPTED -> PREPARING -> READY -> COMPLETED`) | F-08 | Sprint 2 | Reserved `AC-19+` (`D2-04`) | Planned Sprint 2 (`server/tests/sprint-2/`, `client/tests/sprint-2/`) | Planned (`D2-08`) |
| **FR-11** | Simulated Payment (`UNPAID -> PAID / FAILED`, retry) & Counter Receipt | F-09 | Sprint 2 | Reserved `AC-19+` (`D2-04`) | Planned Sprint 2 (`server/tests/sprint-2/`, `client/tests/sprint-2/`) | Planned (`D2-09`) |
| **FR-12** | Operator Sales & Order Metrics Dashboard (**P0 Required**) | F-10 | Sprint 3 | Reserved (`D2-12`) | Planned Sprint 3 (`server/tests/sprint-3/`, `client/tests/sprint-3/`) | Planned (`D2-13`) |
| **FR-13** | Order & Catalog Search / Filtering (**P1 Stretch**) | F-11 | Sprint 3 | Reserved (`D2-12`) | Planned Sprint 3 stretch (`D2-14` / `D2-16` backlog if deferred) | Planned (`D2-14`) |

---

### 2.2 Business Rules (BR) Traceability

| Rule ID | Rule Statement | Implementing Feature | Target Sprint | Enforcing AC | Verification Mechanism | Status |
|---|---|---|---|---|---|---|
| **BR-01** | Authoritative Server-Side Pricing & Minor-Unit Satang (ignore client prices) | F-02, F-03, F-05, F-09 | Sprint 1 / 2 | AC-05, AC-06 | `orders-pricing.unit.test.ts`, `orders-create.api.test.ts`, `OperatorOrders.test.tsx` (`formatTHB` `#86`) | Verified (`e4749bb`) |
| **BR-02** | Line Quantity Boundaries ($1 \le \text{qty} \le 10$, positive integer, stock clamp) | F-02, F-03 | Sprint 1 | AC-07, AC-08 | `orders-pricing.unit.test.ts`, `Catalog.test.tsx` & `Checkout.test.tsx` (`#85` stock clamp) | Verified (`e4749bb`) |
| **BR-03** | Inventory Availability, No Duplicate Lines & Atomic Transaction | F-03 | Sprint 1 | AC-06, AC-08, AC-09, AC-10 | `orders-create.api.test.ts` (`prisma.$transaction` rollback checks) | Verified (`v0.1.0-sprint1`) |
| **BR-04** | Historical Price Snapshot Immutability (`OrderItem.unitPriceAtOrder`) | F-03, F-06 | Sprint 1 / 2 | AC-06, AC-10 | `orders-create.api.test.ts` + planned `F-06` regression (`D2-06`) | Verified S1 / Planned S2 |
| **BR-05** | Customer Ownership & Privacy (cross-customer access returns `404`) | F-04 | Sprint 1 | AC-11, AC-12 | `orders-access.api.test.ts`, `authorization.api.test.ts` | Verified (`v0.1.0-sprint1`) |
| **BR-06** | Strict State Transition Lifecycle (`PLACED -> ACCEPTED` in S1; `409` on invalid) | F-05, F-08 | Sprint 1 / 2 | AC-15, AC-16 | `operator-orders.api.test.ts` + Sprint 2 state machine (`D2-05`) | Verified S1 / Planned S2 |
| **BR-07** | Secure Credential Storage (`bcrypt` salt $\ge 10$, never exposed) | F-01 | Sprint 1 | AC-01, AC-18 | `auth.api.test.ts`, `persistence.api.test.ts` | Verified (`v0.1.0-sprint1`) |
| **BR-08** | Operator Scope & Role Restrictions (`OPERATOR` only -> `403` for `CUSTOMER`) | F-01, F-05..F-11 | Sprint 1 / 2 / 3 | AC-13, AC-17 | `authorization.api.test.ts`, `operator-orders.api.test.ts` + `D2-10` matrix | Verified S1 / Planned S2–S3 |
| **BR-09** | Catalog CRUD Validation & Soft-Deactivation Integrity | F-06 | Sprint 2 | Reserved `AC-19+` | Planned `server/tests/sprint-2/` (`D2-06`) | Planned (`D2-06`) |
| **BR-10** | Cancellation (`PLACED`) & Rejection (`PLACED`/`ACCEPTED` + non-empty reason) | F-07 | Sprint 2 | Reserved `AC-19+` | Planned `server/tests/sprint-2/` (`D2-07`) | Planned (`D2-07`) |
| **BR-11** | Atomic Inventory Restitution on `CANCELLED` / `REJECTED` (no double restore) | F-07 | Sprint 2 | Reserved `AC-19+` | Planned `server/tests/sprint-2/` (`D2-07`) | Planned (`D2-07`) |
| **BR-12** | Linear Extended Fulfillment (`ACCEPTED -> PREPARING -> READY -> COMPLETED`) | F-08 | Sprint 2 | Reserved `AC-19+` | Planned `server/tests/sprint-2/` (`D2-05`, `D2-08`) | Planned (`D2-05`/`08`) |
| **BR-13** | Simulated Payment Lifecycle (`UNPAID` default, `PAID`, `FAILED`, retry, paid-cancel guard) | F-09 | Sprint 2 | Reserved `AC-19+` | Planned `server/tests/sprint-2/` (`D2-09`) | Planned (`D2-09`) |
| **BR-14** | Metrics Net Revenue Accuracy & Search/Filter Scoping | F-10, F-11 | Sprint 3 | Reserved (`D2-12`) | Planned `server/tests/sprint-3/` (`D2-13`, `D2-14`) | Planned (`D2-13`/`14`) |

---

### 2.3 Non-Functional Requirements (NFR) Traceability

| NFR ID | Requirement Statement | Target Metric | Implementing Feature | Enforcing AC | Verification Method | Status |
|---|---|---|---|---|---|---|
| **NFR-01** | Auth & RBAC Enforcement | 100% routes protected; 401 unauth; 403 forbidden; 404 isolated | F-01, F-04, F-05..F-11 | AC-01..AC-04, AC-12, AC-13, AC-17 | `auth.api.test.ts`, `authorization.api.test.ts`, `orders-access.api.test.ts` + `D2-10` | Verified S1 |
| **NFR-02** | Relational Data Persistence | Records persist across process restarts & deployments | F-02..F-09 | AC-10 | `persistence.api.test.ts`, `session-persistence.api.test.ts`, Lab 5 `TEST-L5-43..44` | Verified S1 |
| **NFR-03** | Seed Reproducibility & Idempotence | Consecutive seed runs succeed with zero duplicates & safe prod secrets | F-01, F-02 | AC-18 | `persistence.api.test.ts`, `seed-config.test.ts` | Verified S1 |
| **NFR-04** | Fresh Clone Reproducibility | Fresh clone builds, migrates, seeds, and passes tests cleanly | All | — | Docker multi-stage CI (`ci-docker.yml`, `TEST-L5-10..11`) | Verified S1 |
| **NFR-05** | Order Placement Latency | 10-line order creation responds `< 1000ms` locally | F-03, F-12 | AC-06 | Planned Sprint 3 benchmark test (`D2-14` / Stretch) | Planned S3 |
| **NFR-06** | Responsive UI Layout | Clean layout across `375px`–`1920px` viewports | F-12 | — | Planned Sprint 3 Vitest/RTL & viewport checks (`D2-14` / Stretch) | Planned S3 |
| **NFR-07** | Uniform Safe Error Envelope & Strict ID Validation | Uniform `{ error }` JSON, zero stack/DB leaks; malformed IDs return `400` | F-01..F-11 | AC-02, AC-12 + `AC-19+` | `order-id-validation.api.test.ts` (`#84`), `authorization.api.test.ts`, Sprint 2 API tests | Verified S1 (`e4749bb`) / Active S2 |
| **NFR-08** | Additive Migration & Backward-Compatible Schema Safety | Zero destructive `DROP TABLE`/`DROP COLUMN` in `prisma/migrations/` | F-06..F-09 | Reserved `AC-19+` | `prisma migrate deploy` + migration inspection (`D2-05`, `TEST-L5-45`) | Verified S1 / Active S2 |

---

## 3. Forward and Backward Traceability Analysis

### 3.1 Forward Traceability (Requirements $\rightarrow$ Design $\rightarrow$ Tests)
- Every requirement in the SRS (`FR-01` through `FR-13`, `BR-01` through `BR-14`, and `NFR-01` through `NFR-08`) maps directly to at least one Feature (`F-01` to `F-12`).
- Every Sprint 1 requirement (`FR-01`–`FR-07`, `BR-01`–`BR-08`, `NFR-01`–`NFR-04`, `NFR-07`) is mapped to `AC-01`–`AC-18` and real Vitest test files (`e4749bb`). Sprint 2/3 ACs will be linked in `D2-04`, `D2-12`, and `D2-15`.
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
| **Acceptance Criteria (AC)** | 18 (+S2/S3 `AC-19+` in `D2-04`/`D2-12`) | 18 (100% Verified) | Pending `D2-04` | Pending `D2-12` | **S1 Complete / S2–S3 Scoped** |
