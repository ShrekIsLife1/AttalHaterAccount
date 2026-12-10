# CPE 334 Final Project Delivery — UniMerch Campus Store

- **Students:** Clément Dominique Delrieu (`69540460016`, `@ClemDelGh`) & Baptiste Carré (`69540460014`, `@ShrekIsLife1`)
- **Theme:** Theme 4 — E-Commerce / Ordering System
- **Repository:** https://github.com/ShrekIsLife1/AttalHaterAccount
- **Release Tag / Commit:** `v1.0.0` (`6a0f24a`)
- **Deployed URL:** https://s3c35c9bd-4d7hbszvwq-as.a.run.app

## Navigation Table
| Part | Contents | Page (after PDF export) |
|---|---|---|
| Part A | Feature Completion Table & Evidence Screenshots | ⬜ |
| Part B | Release History, PR Chains, Contributions & AI-Use | ⬜ |
| Part C | Engineering Appendix (SRS, Features, SDS, Sprint Specs, Final Traceability) | ⬜ |
| Part D | Test Counts, Excerpts, QA Pack, Setup & Post-Deploy Record | ⬜ |
| Part E | Video Presentation Link & Timestamp Index | ⬜ |

---
# Part A — Completion Status & Demos
# Feature Completion Table

Generated from Vitest JSON results at commit `f972ec8`. Target release tag: `v1.0.0`.

| Feature | AC | Implementation (commit) | Verification | Result | Release tag |
|---|---|---|---|---|---|
| **F-01**: Session Auth & RBAC | AC-01..04, AC-13, AC-17, AC-18 | `b225b0e` | `auth.api.test.ts` (12/12), `authorization.api.test.ts` (18/18), `authorization-all.api.test.ts` (36/36) | **PASS** | `v1.0.0` |
| **F-02**: Active Product Catalog | AC-05, AC-18 | `1703079` | `catalog.api.test.ts` (6/6), `Catalog.test.tsx` (3/3) | **PASS** | `v1.0.0` |
| **F-03**: Multi-Item Order Placement | AC-06..10 | `9a3d5a4` | `orders-create.api.test.ts` (10/10), `orders-pricing.unit.test.ts` (9/9) | **PASS** | `v1.0.0` |
| **F-04**: Customer Order History & Isolation | AC-11, AC-12 | f972ec8 | `orders-access.api.test.ts` (5/5), `MyOrders.test.tsx` (5/5) | **PASS** | `v1.0.0` |
| **F-05**: Operator Queue & Accept | AC-13..17 | `9a3d5a4` | `operator-orders.api.test.ts` (9/9), `OperatorOrders.test.tsx` (6/6) | **PASS** | `v1.0.0` |
| **F-06**: Operator Catalog CRUD | AC-19..24 | `823c22b` | `operator-products.api.test.ts` (8/8), `OperatorCatalog.test.tsx` (3/3) | **PASS** | `v1.0.0` |
| **F-07**: Cancel & Reject w/ Stock Restore | AC-25..29 | `7437134` | `orders-reject-cancel.api.test.ts` (4/4), `OrderDetail.test.tsx` (4/4) | **PASS** | `v1.0.0` |
| **F-08**: Extended Fulfillment Lifecycle | AC-30..33 | `1a4beaf` | `orders-fulfillment.api.test.ts` (4/4), `order-state-machine.unit.test.ts` (2/2) | **PASS** | `v1.0.0` |
| **F-09**: Simulated Payment & Receipt | AC-34..38 | `823c22b` | `orders-payment.api.test.ts` (4/4), `OrderDetail.test.tsx` (4/4) | **PASS** | `v1.0.0` |
| **F-10**: Operator Sales Analytics (P0) | AC-39..43 | `c63829c` | `operator-analytics.api.test.ts` (3/3), `e2e-sprint3.api.test.ts` (1/1), `OperatorAnalytics.test.tsx` (2/2) | **PASS** | `v1.0.0` |
| **F-11**: Order & Catalog Search/Filter (P1) | AC-44..46 | `f5f3c80` | `search-filter.api.test.ts` (2/2), `SearchFilter.test.tsx` (2/2) | **PASS** | `v1.0.0` |
| **F-12**: Latency, Error Envelope & Responsive (P1) | AC-47, AC-48, NFR-05..07 | `b512f01` | `error-format.api.test.ts` (1/1), `performance.api.test.ts` (1/1), `ErrorStates.test.tsx` (1/1) | **PARTIAL (NFR-06 MANUAL TODO)** | `v1.0.0` |

---
# Part B — Process, History & Contributions
## Git Contributions (`git shortlog -sn`)
```text
   120	ClemDelGh
    79	ShrekIsLife1
     1	dependabot[bot]
```

## AI-Use Declaration
| Issue / Task | AI Tool Used | Scope & Human Verification |
|---|---|---|
| Lab 5–6 (`#17`–`#24`, `#83`–`#95`) | Antigravity | Cloud Run CI/CD, Lab 6 UAT & bugfixes; verified by Vitest & partner re-test |
| Sprint 2 (`D2-01`–`D2-11`) | Antigravity | Contracts, schema migration, F-06..F-09 TDD; verified by team PR reviews & Vitest |
| Sprint 3 (`D2-12`–`D2-16`, `FD-01`–`FD-10`) | Antigravity | F-10..F-12, AuthZ matrix, verification scripts, QA/evidence packs; verified by `final-verify.sh` (`35/35` server, `16/16` client) |

---
# Part C — Engineering Appendix

# Software Requirements Specification (SRS)

**Project:** UniMerch Campus Store (Theme 4: E-Commerce or Ordering System)  
**Course:** CPE 334 — Introduction to Software Engineering in the Age of AI Agents  
**Scope:** Full Product Baseline (Sprints 1, 2, and 3)  
**Authors:** Student Cl (Author) & Student Ba (Reviewer)  
**Deliverable 2 Revision (`D2-02`):** Ba (`@ShrekIsLife1`, Author) & Cl (`@ClemDelGh`, Reviewer)  
**Status:** Updated Deliverable 2 Baseline (`2026-12-10` — synced with `docs/change-register.md`)  

---

## 1. Problem Statement & Context

### 1.1 Context
The **UniMerch Campus Store** is an on-campus merchandise shop serving university students, faculty, alumni, and administrative staff. The shop offers branded merchandise, apparel (hoodies, t-shirts), stationery (notebooks, pens), and everyday campus accessories (water bottles, tote bags, mugs).

### 1.2 Stakeholder Problem
Currently, the physical store suffers from substantial operational bottlenecks:
- **Long Counter Queues:** During semester openings and campus events, students wait in long queues just to enquire about product availability and prices.
- **Stock Inconsistencies:** Store operators manually track physical inventory, leading to overselling or discovering that requested items are out of stock after payment attempts.
- **Manual Order Processing:** Paper-based receipts and untracked orders result in delayed fulfillment and occasional misplaced orders.
- **Pricing Discrepancies:** Outdated printed price tags lead to friction at checkout when prices are updated in central store logs.

### 1.3 Solution Vision
A robust web-based ordering application that allows customers to view authoritative catalog items with live availability, place multi-item orders with server-validated pricing, and track their order status. Store operators manage an organized incoming queue, review order lines, and progress orders through transparent fulfillment stages.

---

## 2. Actors and Responsibilities

| Actor | Description | Core Responsibilities |
|---|---|---|
| **Customer** | Enrolled student or staff member purchasing merchandise | - Authenticate securely via email and password.<br>- Browse product catalog with authoritative prices and stock availability.<br>- Assemble and submit multi-line orders.<br>- View own order history and track order status.<br>- Cannot modify catalog, cannot accept orders, cannot view other customers' orders. |
| **Operator** | Campus store staff member managing fulfillment and catalog | - Authenticate securely via email and password.<br>- View incoming orders queue (`PLACED`) sorted chronologically.<br>- Accept incoming orders (`PLACED -> ACCEPTED`) with recorded timestamp and operator identity.<br>- Progress order fulfillment in subsequent sprints (`PREPARING -> READY -> COMPLETED`).<br>- Manage catalog items, pricing, and stock levels (Sprint 2).<br>- Cannot place orders as an operator; accesses customer orders within store scope. |

---

## 3. Product Scope and Explicit Exclusions

### 3.1 In Scope
- **Sprint 1 (Delivered & Hardened Baseline — `v0.1.0-sprint1` / `e4749bb`):**
  - Session-based authentication with role-based access control (`CUSTOMER`, `OPERATOR`).
  - Read-only product catalog displaying live availability badges and minor-unit prices.
  - Multi-line customer order placement with server-side pricing, inventory validation, and atomic stock decrement.
  - Customer order history ("My Orders") and individual order detail retrieval.
  - Operator incoming order list and atomic order acceptance transition (`PLACED -> ACCEPTED`).
  - Persistent relational database storage (PostgreSQL via Prisma), idempotent seed data, Lab 5 container/cloud probes (`/api/health`, `/api/ready`, `/api/version`), and Lab 6 defect fixes (`#83`–`#86`).
- **Sprint 2 (Active Expansion — Deliverable 2 Target):**
  - Operator catalog management (create, update, toggle active status, restock).
  - Order cancellation by customer (while `PLACED`) and rejection by operator with reason (`PLACED` or `ACCEPTED`, restoring stock atomically).
  - Extended order fulfillment lifecycle (`ACCEPTED -> PREPARING -> READY -> COMPLETED`).
  - Simulated payment status (`UNPAID` default, `PAID`, `FAILED`) and digital counter receipt.
- **Sprint 3 (Analytics Priority & Stretch Hardening):**
  - **P0 Required (`F-10`):** Operator sales and order metrics summary (revenue in minor units, order counts by status, top-selling items).
  - **P1 Stretch (`F-11`, `F-12`):** Order/catalog search and filtering, hardened error handling, responsive checks, and latency verification (deferred items tracked in `D2-16` Remaining Work if time-boxed).

### 3.2 Explicit Exclusions
- **No Real Payment Gateways:** Integration with live payment gateways (Stripe, PayPal, promptpay banking APIs) is strictly excluded; simulated payment states and synthetic transactions are used.
- **No External Delivery / Logistics APIs:** Delivery is on-campus pickup at the UniMerch service counter; no third-party courier APIs (DHL, Kerry) are integrated.
- **No External Communication Providers:** No external SMS (Twilio) or email (SendGrid) providers; order notifications and status updates occur strictly within the authenticated web application.
- **No Self-Registration or Password Recovery in Sprint 1:** User accounts are provisioned via reproducible, idempotent seed scripts with pre-hashed credentials. Self-registration and password reset workflows are out of scope for Sprint 1.

---

## 4. Functional Requirements (FR)

### 4.1 Sprint 1 Requirements (Baseline Vertical Slice)
- **FR-01 (User Authentication):** A user can submit valid credentials (email and password) to log in. The system creates a secure session and returns the user's profile (`id`, `name`, `role`). Password hashes are never returned.
- **FR-02 (User Logout):** An authenticated user can log out. The backend invalidates the session server-side, clearing the authentication cookie. Subsequent requests with the terminated session are rejected.
- **FR-03 (Catalog Browsing):** An authenticated customer or operator can retrieve the catalog of products. Each product displays name, description, unit price (formatted in minor units), and an availability status (`inStock` or `unavailable`).
- **FR-04 (Order Placement):** A customer can submit an order containing 1 to $N$ distinct product lines with specified quantities. The server computes the total authoritatively, validates stock, snapshots unit prices, decrements inventory, and saves the order in `PLACED` status in a single atomic transaction.
- **FR-05 (Customer Order History & Detail):** A customer can view a list of all orders they previously placed (showing order ID, date, status, and total). The customer can open any of their own orders to inspect full line details.
- **FR-06 (Operator Incoming Orders):** An operator can view a queue of all incoming orders with `status = PLACED`, ordered chronologically (oldest first) to ensure fair first-in-first-out processing.
- **FR-07 (Operator Order Acceptance):** An operator can accept a `PLACED` order. The backend updates the order `status = ACCEPTED`, records `acceptedAt` timestamp, and records `acceptedByOperatorId` referencing the acting operator.

### 4.2 Sprint 2 Requirements (Core Expansion)
- **FR-08 (Operator Catalog Management — `F-06`):** An operator can create a new product, edit product metadata (name, description, price in minor units), adjust `stockQuantity`, and toggle product `isActive` status (`FR-08` updates must never alter historical `OrderItem.unitPriceAtOrder`).
- **FR-09 (Order Cancellation and Rejection — `F-07`):** A customer can cancel their own order while it remains in `PLACED` status (restoring stock atomically). An operator can reject a `PLACED` or `ACCEPTED` order with a non-empty reason note (restoring stock atomically).
- **FR-10 (Extended Fulfillment Transitions — `F-08`):** An operator can advance an active order through sequential statuses: `ACCEPTED -> PREPARING -> READY -> COMPLETED` with audit timestamps and operator attribution.
- **FR-11 (Simulated Payment Processing & Counter Receipt — `F-09`):** Newly placed orders start with `paymentStatus = UNPAID`. A customer can execute or retry a simulated payment on their active order (`UNPAID -> PAID` or `UNPAID -> FAILED`, retryable `FAILED -> PAID`), generating a synthetic `paymentReference` and printable digital counter pickup receipt.

### 4.3 Sprint 3 Requirements (Analytics & Stretch Hardening)
- **FR-12 (Sales and Order Analytics — `F-10`, P0 Required):** An operator can view aggregated sales figures: net revenue in minor units (excluding `CANCELLED`/`REJECTED` orders), order counts categorized by status, and top-selling items by units sold.
- **FR-13 (Order Search and Filtering — `F-11`, P1 Stretch):** Users can search and filter orders and products: customers search active products and filter own orders by status/date range; operators filter all orders by customer email, status, and date range.

---

## 5. Business Rules (BR)

- **BR-01 (Authoritative Server-Side Pricing):** Order line totals and order grand totals must be calculated strictly on the backend using authoritative product prices stored in the database. Any client-submitted `price`, `unitPrice`, or `total` in the request body is completely ignored.
- **BR-02 (Line Quantity Boundaries):** Each order line `quantity` must be a positive integer such that $1 \le \text{quantity} \le \text{MAX\_QTY\_PER\_LINE}$ (configured to 10). Quantities $\le 0$, non-integers, missing values, or values $> 10$ must be rejected with HTTP 400.
- **BR-03 (Inventory Availability & Atomicity):** A product is orderable only if `isActive = true` and `stockQuantity >= requested_quantity`. An order cannot contain duplicate product entries across multiple lines. If any line item is unavailable or invalid, the entire order submission is rejected (HTTP 400 or 409), no partial order is saved, and product stock remains unchanged (all-or-nothing database transaction).
- **BR-04 (Price Snapshot Immutability):** When an order is created, the current unit price of each item is captured in `OrderItem.unitPriceAtOrder`. Any subsequent price updates to `Product.priceMinor` in the catalog must never alter historical orders or their computed totals.
- **BR-05 (Customer Ownership & Privacy):** A customer can access only orders where `Order.customerId` matches their own authenticated user ID. Any request by Customer A to read or inspect Customer B's order must return HTTP 404 (Not Found) without confirming the existence of the record or leaking private data.
- **BR-06 (Strict State Transition Lifecycle):** In Sprint 1, the only permitted order state transition is `PLACED -> ACCEPTED` initiated by an operator. Transitioning an order that is already `ACCEPTED` (or in any other status) must be rejected with HTTP 409 (Conflict), leaving database state untouched.
- **BR-07 (Secure Credential Storage):** Passwords must never be stored in plaintext. Passwords must be hashed using a salted cryptographic hashing algorithm (bcrypt with minimum work factor 10 or argon2) prior to database insertion.
- **BR-08 (Operator Scope and Role Restrictions):** Only authenticated users with role `OPERATOR` are authorized to list incoming orders, manage catalog items, advance/reject fulfillment, or access store summaries. Any request by a `CUSTOMER` to operator endpoints must be rejected with HTTP 403 (Forbidden).
- **BR-09 (Catalog CRUD & Soft-Deactivation Integrity — Sprint 2 `F-06`):** Only `OPERATOR` accounts may create or update catalog items (`priceMinor >= 0`, `stockQuantity >= 0` strictly integers). Historical `Product` records referenced by orders are soft-deactivated (`isActive = false`) rather than hard-deleted, and catalog price edits never mutate prior `OrderItem.unitPriceAtOrder` (`BR-04`).
- **BR-10 (Cancellation & Rejection Preconditions — Sprint 2 `F-07`):** A customer may cancel only their own order (`customerId == session.userId`) while `status = PLACED`. An operator may reject an order only while `status` is `PLACED` or `ACCEPTED` and must supply a non-empty `rejectionReason`. Disallowed transitions return `HTTP 409 Conflict`.
- **BR-11 (Atomic Inventory Restitution — Sprint 2 `F-07`):** Transitioning an order to `CANCELLED` or `REJECTED` must atomically restore `stockQuantity` for every `OrderItem` in the same `prisma.$transaction`, guaranteeing no double-restoration on repeated requests (`HTTP 409 Conflict`).
- **BR-12 (Linear Extended Fulfillment Progression — Sprint 2 `F-08`):** Post-acceptance fulfillment follows strictly `PLACED -> ACCEPTED -> PREPARING -> READY -> COMPLETED`. Skipping stages, reversing order, or transitioning terminal orders (`COMPLETED`, `CANCELLED`, `REJECTED`) must fail with `HTTP 409 Conflict`.
- **BR-13 (Simulated Payment Lifecycle & Receipt Rules — Sprint 2 `F-09`):** Orders initialize with `paymentStatus = UNPAID`. Only the owning customer may trigger simulated payment (`UNPAID -> PAID` or `UNPAID -> FAILED`, retryable `FAILED -> PAID`) on non-cancelled/non-rejected orders. Once `PAID`, cancellation is disallowed (`409`), and a synthetic `paymentReference` / counter receipt is available.
- **BR-14 (Metrics Consistency & Search Privacy Scoping — Sprint 3 `F-10`/`F-11`):** Aggregated sales metrics compute totals strictly in minor units (`satang`) and exclude `CANCELLED`/`REJECTED` orders from net revenue. Customer product searches exclude inactive items (`isActive = false`) and customer order filters enforce `customerId == session.userId`.

---

## 6. Non-Functional Requirements (NFR)

| NFR ID | Requirement Statement | Measurable Target | Verification Method | Sprint |
|---|---|---|---|---|
| **NFR-01** | **Authentication & Role Authorization Enforcement** | 100% of protected routes reject unauthenticated requests with HTTP 401 and empty/safe error payload; role violations return HTTP 403; cross-user order access returns HTTP 404. | Automated integration tests (`auth.api.test.ts`, `orders-access.api.test.ts`, `operator-orders.api.test.ts`). | Sprint 1 |
| **NFR-02** | **Relational Data Persistence Across Restarts** | All database records (users, products, orders, order items, sessions) persist across application process stops and restarts. | Automated persistence test (`persistence.api.test.ts`) that disconnects, queries data, and verifies state intact. | Sprint 1 |
| **NFR-03** | **Seed Reproducibility & Idempotence** | Executing the database seed command consecutively does not produce duplicate rows or trigger constraint violations. | Scripted test running `npm run seed && npm run seed` and asserting identical record counts. | Sprint 1 |
| **NFR-04** | **Fresh Clone Reproducibility** | A developer can clone a fresh repository and execute install, migration, seed, test, and dev server in under 5 minutes following only the `README.md`. | Timed manual and scripted clean-room test on a separate workspace clone. | Sprint 1 |
| **NFR-05** | **Order Placement Latency** | A valid 10-line order creation request responds with HTTP 201 in under $1000\text{ ms}$ on local developer environment. | Automated benchmark test measuring API round-trip duration under local test database (`server/tests/`). | Sprint 3 |
| **NFR-06** | **Responsive User Interface** | Web application layouts adapt cleanly without horizontal scrolling or clipping across screen widths from $375\text{ px}$ (mobile) to $1920\text{ px}$ (desktop). | Visual viewport checks and automated Vitest + RTL / Playwright assertions (`[STRETCH P1]`). | Sprint 3 |
| **NFR-07** | **Uniform Safe Error Envelope & Strict ID Validation** | 100% of error responses return structured `{ "error": string, ... }` JSON without Prisma stack traces, file paths, or enumeration leaks; non-integer or out-of-range route IDs return HTTP 400 (`Invalid ... ID`). | Supertest API boundary & negative tests (`order-id-validation.api.test.ts`, authorization and Sprint 2 state tests). | Sprint 1 / 2 |
| **NFR-08** | **Additive Migration & Backward-Compatible Schema Safety** | All Prisma migrations in `server/prisma/migrations/` are strictly additive (`CREATE TABLE` / `ADD COLUMN` / enum extension) with zero destructive `DROP TABLE` or `DROP COLUMN`, preserving Sprint 1 data across upgrades. | Automated/CI migration inspection (`grep` check) and persistence tests across schema migrations (`D2-05`). | Sprint 2 |

---

## 7. Assumptions, Frozen Design Decisions, and Open Questions

| Topic / Decision | Chosen Resolution & Justification | Status |
|---|---|---|
| **Domain Context** | Campus merchandise store (UniMerch): single-store catalog, single fulfillment team, student/staff customers. | Frozen |
| **User Roles** | Exactly two roles: `CUSTOMER` and `OPERATOR`. Exactly one role per account. Simplifies Sprint 1 RBAC while fulfilling rubric requirements. | Frozen |
| **Monetary Representation** | All currency values (`priceMinor`, `totalMinor`, `unitPriceAtOrder`) are stored strictly as **integers in minor units** (e.g., satang or cents; 100 minor units = 1 unit). Float arithmetic is strictly prohibited to avoid rounding errors. Currency fixed to THB. | Frozen |
| **Order & Payment Statuses** | Order lifecycle spans Sprint 1 (`PLACED`, `ACCEPTED`) and Sprint 2 (`CANCELLED`, `REJECTED`, `PREPARING`, `READY`, `COMPLETED`). Simulated payment status uses `UNPAID` (default), `PAID`, `FAILED` (`CR-04`). | Updated (`D2-02`) |
| **Order Lines & Limits** | 1 to $N$ lines per order. `quantity` between 1 and $\text{MAX\_QTY\_PER\_LINE} = 10$. Duplicate items within one order payload are rejected (HTTP 400). | Frozen |
| **Inventory Management** | `Product.isActive` (boolean) and `Product.stockQuantity` (integer $\ge 0$). Decremented atomically in the same database transaction as order creation. If stock is insufficient, whole order fails. | Frozen |
| **Authoritative Pricing** | Server re-queries database for product prices at order creation time. Any client-sent totals or prices are discarded. | Frozen |
| **Price Snapshot** | `OrderItem.unitPriceAtOrder` records unit price at order placement time. Future product catalog price changes never mutate historical orders. | Frozen |
| **Authentication Mechanism** | Server-side session table (`Session`) with cryptographically secure random session tokens delivered in `HttpOnly`, `SameSite=Lax` cookies. Session expiration set to 8 hours. Logout invalidates session in DB. | Frozen |
| **Error Handling Policy** | Generic HTTP 401 for bad credentials, missing session, expired session, or inactive account (no user enumeration). HTTP 403 for role violations. HTTP 404 without data leak for cross-customer order requests. HTTP 400 with field-specific errors for invalid input. HTTP 409 for invalid state transitions or concurrent conflicts. | Frozen |
| **Seed Data Specification** | Idempotent seed containing $\ge 3$ customers, $\ge 2$ operators, and $\ge 8$ products (including $\ge 1$ inactive product and $\ge 1$ product with `stockQuantity = 0`). Seed passwords loaded from environment variables, never committed to Git. | Frozen |

# Feature Inventory

**Project:** UniMerch Campus Store (Theme 4: E-Commerce or Ordering System)  
**Course:** CPE 334 — Introduction to Software Engineering in the Age of AI Agents  
**Authors:** Student Ba (Author, Issue #2) & Student Cl (Reviewer)  
**Deliverable 2 Revision (`D2-02`):** Ba (`@ShrekIsLife1`, Author) & Cl (`@ClemDelGh`, Reviewer)  
**Status:** Updated Deliverable 2 Baseline (`2026-12-10`)  

---

## 1. Overview & Feature Strategy

The UniMerch Campus Store feature breakdown follows a strict incremental strategy across three sprints:
- **Sprint 1 (Baseline & Working Slice — DELIVERED `v0.1.0-sprint1` + Lab 5/6 `e4749bb`):** Complete end-to-end purchasing workflow from authenticated customer catalog browsing to atomic multi-line order placement and operator order acceptance, hardened via Lab 6 (`#83`–`#86`).
- **Sprint 2 (Core Operational Expansion — ACTIVE TARGET):** Operator catalog and stock management (`F-06`), customer cancellation and operator rejection with stock rollback (`F-07`), extended fulfillment lifecycle (`F-08`), and simulated payment with digital counter receipt (`F-09`).
- **Sprint 3 (Analytics & Stretch Hardening):** Operator metrics & sales summary dashboard (`F-10`, **P0 Required**), search/filtering (`F-11`, **P1 Stretch**), and responsiveness/latency hardening (`F-12`, **P1 Stretch**).

> **Deliverable 2 Scope & Stable ID Enforcement (`D2-02`):**  
> Sprint 1 features (`F-01`–`F-05`) and Acceptance Criteria (`AC-01`–`AC-18`) remain frozen and continuously regression-tested. Requirement mappings across this inventory are aligned with canonical IDs in `docs/srs.md` (`FR-01`–`FR-13`, `BR-01`–`BR-14`, `NFR-01`–`NFR-08`); Sprint 2 Acceptance Criteria begin at **`AC-19`** (defined in `D2-03`/`D2-04`).

---

## 2. Sprint 1 Feature Inventory (Baseline Working Slice)

### Feature F-01: Session Authentication and Role-Based Access Control
- **Primary Actor:** Customer, Operator
- **Target Sprint:** Sprint 1
- **Complexity:** Medium
- **Purpose:** Secure the application using server-side session management with role-based segregation (`CUSTOMER` vs. `OPERATOR`).
- **Core Capabilities:**
  - Login via email and password using bcrypt-hashed credentials (`BR-07`).
  - Issue cryptographically secure random session tokens delivered in `HttpOnly`, `SameSite=Lax` cookies.
  - Active session validation middleware rejecting unauthenticated requests with generic HTTP 401 (`NFR-01`).
  - Role-based authorization middleware rejecting unauthorized operations with HTTP 403 (`FR-03`, `BR-08`).
  - Explicit logout endpoint invalidating sessions server-side in the database (`FR-02`).
- **Associated Requirements:** `FR-01`, `FR-02`, `BR-07`, `BR-08`, `NFR-01`, `NFR-07`
- **Acceptance Criteria:** `AC-01`, `AC-02`, `AC-03`, `AC-04`, `AC-13`, `AC-17`, `AC-18`

### Feature F-02: Authoritative Product Catalog & Availability Display
- **Primary Actor:** Customer
- **Target Sprint:** Sprint 1
- **Complexity:** Low
- **Purpose:** Provide customers with an authoritative, read-only view of merchandise with real-time stock levels and non-floating-point prices.
- **Core Capabilities:**
  - Retrieve active products (`isActive = true`) ordered predictably (`FR-03`).
  - Display prices strictly in minor units (integer satang, e.g. 25000 = 250.00 THB) and clamp UI selectors to available stock (`#85`).
  - Compute availability badges dynamically: "In Stock" (`stockQuantity > 0`) or "Out of Stock" (`stockQuantity = 0`).
  - Filter out inactive products from standard customer catalog view.
- **Associated Requirements:** `FR-03`, `BR-02`, `NFR-02`, `NFR-03`
- **Acceptance Criteria:** `AC-05`, `AC-18`

### Feature F-03: Multi-Item Order Creation with Server-Side Validation & Atomic Decrement
- **Primary Actor:** Customer
- **Target Sprint:** Sprint 1
- **Complexity:** High
- **Purpose:** Enable customers to assemble and submit multi-item orders with strict server-side inventory verification, authoritative pricing, and atomic stock updates.
- **Core Capabilities:**
  - Accept order payloads containing 1 to $N$ order lines (`productId`, `quantity`).
  - Enforce quantity boundaries ($1 \le \text{quantity} \le 10$) and reject duplicate product IDs within a single payload (`BR-02`, `BR-03`).
  - Discard any client-sent prices; re-query authoritative prices from database (`BR-01`).
  - Execute inventory validation and atomic stock decrement inside an all-or-nothing database transaction (`BR-03`).
  - Reject order with HTTP 400 if any requested item is inactive (`isActive = false`) or has insufficient stock.
  - Capture price snapshots (`unitPriceAtOrder`) for every line item to preserve historical accuracy (`BR-04`).
  - Initialize order with status `PLACED`, display Checkout confirmation banner (`#83`), and record creation timestamp (`FR-04`).
- **Associated Requirements:** `FR-04`, `BR-01`, `BR-02`, `BR-03`, `BR-04`, `NFR-01`, `NFR-02`, `NFR-07`
- **Acceptance Criteria:** `AC-06`, `AC-07`, `AC-08`, `AC-09`, `AC-10`

### Feature F-04: Customer Order History and Ownership-Isolated Detail Retrieval
- **Primary Actor:** Customer
- **Target Sprint:** Sprint 1
- **Complexity:** Medium
- **Purpose:** Allow customers to track their own orders while strictly preventing cross-customer data leakage.
- **Core Capabilities:**
  - Retrieve customer's own order history ("My Orders") ordered newest first (`FR-05`).
  - Retrieve individual order detail including item lines, quantities, unit prices at order time, and order total (`FR-05`).
  - Enforce ownership isolation: return HTTP 404 (with no metadata leak) if a customer attempts to query an order belonging to another customer, and return HTTP 400 for malformed/non-integer order IDs (`#84`, `NFR-07`).
- **Associated Requirements:** `FR-05`, `BR-05`, `NFR-01`, `NFR-02`, `NFR-07`
- **Acceptance Criteria:** `AC-11`, `AC-12`

### Feature F-05: Operator Order Queue and Single-Step Acceptance Transition
- **Primary Actor:** Operator
- **Target Sprint:** Sprint 1
- **Complexity:** Medium
- **Purpose:** Allow store staff to view incoming customer orders and accept them for processing with full auditability.
- **Core Capabilities:**
  - Display incoming orders queue restricted to status `PLACED`, sorted chronologically (oldest first) with shared `formatTHB` (`฿`) formatting (`#86`, `FR-06`).
  - Enforce role check: reject access by `CUSTOMER` role with HTTP 403 (`BR-08`).
  - Execute atomic order acceptance (`PLACED -> ACCEPTED`), recording accepting `operatorId` and `acceptedAt` timestamp (`FR-07`).
  - Guard state transitions and malformed IDs: reject transitions on orders not in `PLACED` state with HTTP 409 Conflict (`BR-06`) and non-integer IDs with HTTP 400 (`#84`, `NFR-07`).
- **Associated Requirements:** `FR-06`, `FR-07`, `BR-06`, `BR-08`, `NFR-01`, `NFR-07`
- **Acceptance Criteria:** `AC-13`, `AC-14`, `AC-15`, `AC-16`, `AC-17`

---

## 3. Sprint 2 Feature Inventory (Core Expansion)

### Feature F-06: Operator Catalog & Inventory Management
- **Primary Actor:** Operator
- **Target Sprint:** Sprint 2
- **Complexity:** High
- **Purpose:** Empower store operators to manage the merchandise catalog without direct database access.
- **Core Capabilities:**
  - Create new product items with title, description, minor-unit price (`priceMinor >= 0`), initial stock (`stockQuantity >= 0`), and active status.
  - Update product details, update prices (without affecting past `OrderItem.unitPriceAtOrder`), and adjust/restock inventory.
  - Toggle product active state (`isActive: true/false`) cleanly (`BR-09`).
- **Associated Requirements:** `FR-08`, `BR-04`, `BR-08`, `BR-09`, `NFR-07`, `NFR-08`
- **Acceptance Criteria:** Reserved `AC-19+` (`D2-03` / `D2-04`)

### Feature F-07: Customer Order Cancellation and Operator Rejection
- **Primary Actor:** Customer, Operator
- **Target Sprint:** Sprint 2
- **Complexity:** Medium
- **Purpose:** Provide safe escape paths for orders prior to physical preparation, with automatic inventory rollback.
- **Core Capabilities:**
  - Customer can cancel own unpaid order while in `PLACED` status (`PLACED -> CANCELLED`).
  - Operator can reject an order with a required non-empty reason note (`PLACED -> REJECTED` or `ACCEPTED -> REJECTED`).
  - Atomically restore product inventory on order cancellation or rejection with `409 Conflict` guards (`BR-10`, `BR-11`).
- **Associated Requirements:** `FR-09`, `BR-03`, `BR-10`, `BR-11`, `NFR-07`, `NFR-08`
- **Acceptance Criteria:** Reserved `AC-19+` (`D2-03` / `D2-04`)

### Feature F-08: Extended Order Fulfillment Lifecycle
- **Primary Actor:** Operator
- **Target Sprint:** Sprint 2
- **Complexity:** Medium
- **Purpose:** Track orders through physical pickup stages at the campus store counter.
- **Core Capabilities:**
  - Linear state progression: `ACCEPTED -> PREPARING -> READY -> COMPLETED`.
  - Record stage transition timestamps and acting operator ID (`BR-12`).
  - Reject invalid, skipped, or backwards state transitions with HTTP 409 Conflict.
- **Associated Requirements:** `FR-10`, `BR-06`, `BR-08`, `BR-12`, `NFR-07`, `NFR-08`
- **Acceptance Criteria:** Reserved `AC-19+` (`D2-03` / `D2-04`)

### Feature F-09: Simulated Payment & Digital Counter Receipt
- **Primary Actor:** Customer, Operator
- **Target Sprint:** Sprint 2
- **Complexity:** Low
- **Purpose:** Provide realistic checkout payment state management and pickup receipt confirmation without connecting to live bank APIs.
- **Core Capabilities:**
  - Explicit payment status lifecycle on orders: **`UNPAID` (default), `PAID`, `FAILED`** (allowing retry from `FAILED -> PAID`, `CR-04`).
  - Synthetic `paymentReference` / transaction record generated on payment attempt.
  - Printable digital counter pickup receipt showing order ID, payment badge, reference, and itemized snapshot (`BR-13`).
- **Associated Requirements:** `FR-11`, `BR-01`, `BR-13`, `NFR-07`, `NFR-08`
- **Acceptance Criteria:** Reserved `AC-19+` (`D2-03` / `D2-04`)

---

## 4. Sprint 3 Feature Inventory (Analytics & Stretch Hardening)

### Feature F-10: Operator Metrics & Sales Analytics Dashboard (**P0 Required**)
- **Primary Actor:** Operator
- **Target Sprint:** Sprint 3
- **Complexity:** Medium
- **Purpose:** Give store operators visibility into store performance, revenue, and queue health.
- **Core Capabilities:**
  - Compute summary metrics in minor units: net revenue (excluding `CANCELLED`/`REJECTED`), completed order count, active queue breakdown by status.
  - Top-selling merchandise breakdown by units sold (`BR-14`).
  - Daily/recent order volume summary (`FR-12`).
- **Associated Requirements:** `FR-12`, `BR-08`, `BR-14`, `NFR-05`, `NFR-07`

### Feature F-11: Advanced Search and Filtering (**P1 Stretch**)
- **Primary Actor:** Customer, Operator
- **Target Sprint:** Sprint 3
- **Complexity:** Low
- **Purpose:** Streamline navigation in expanding merchandise catalogs and large order archives.
- **Core Capabilities:**
  - Keyword search by title/description for active products.
  - Filter orders by date range, customer email (operator only), and fulfillment status (`BR-14`).
- **Associated Requirements:** `FR-13`, `BR-05`, `BR-08`, `BR-14`, `NFR-07`

### Feature F-12: System Hardening, Responsive Viewports & Performance Tuning (**P1 Stretch**)
- **Primary Actor:** System / All
- **Target Sprint:** Sprint 3
- **Complexity:** High
- **Purpose:** Ensure production-grade reliability, accessibility, and high performance.
- **Core Capabilities:**
  - Responsive layout verified across mobile (375px), tablet (768px), and desktop (1920px) viewports (`NFR-06`).
  - Latency verification ensuring 10-line order placement under 1000ms (`NFR-05`).
  - Comprehensive automated regression suite (Vitest + Supertest + RTL; `CR-06`).
- **Associated Requirements:** `NFR-04`, `NFR-05`, `NFR-06`, `NFR-07`, `NFR-08`

# System-Level Software Design Specification (SDS)

**Project:** UniMerch Campus Store (Theme 4: E-Commerce or Ordering System)  
**Document:** System-Level Architecture & Technical Design Specification  
**Authors:** Student Cl (Author) & Student Ba (Reviewer)  
**Deliverable 2 Revision (`D2-04`):** Ba (`@ShrekIsLife1`, Author) & Cl (`@ClemDelGh`, Reviewer)  
**Status:** Updated Sprint 2 Engineering Baseline (`2026-12-10` — synced with `F-06`–`F-09` & `data-and-state-model.md`)  

---

## 1. System Architecture & Technology Stack

### 1.1 Architectural Overview
The UniMerch Campus Store is structured as a classical, robust **three-tier client-server modular architecture**:

1. **Presentation Layer (UI Client):** Single Page Application (SPA) built with React 18, TypeScript, and Vite. Responsive styling is provided by Bootstrap 5 with custom CSS variables.
2. **Application / API Layer (Backend Server):** Modular Node.js / Express application written in TypeScript. Enforces all business logic, authorization policies, schema validation (Zod), and session management.
3. **Data Layer (Persistent Relational Database):** PostgreSQL 16 database managed via Prisma ORM 5. Persists entities across restarts with declarative schema migrations and strict integrity constraints.

```
+-----------------------------------------------------------------------------------+
|                            PRESENTATION TIER (Browser)                            |
|  React 18 + TypeScript + Vite | Role-Aware Navigation Shell | Bootstrap 5 Layout  |
+-----------------------------------------------------------------------------------+
                                     |
               HTTPS / JSON REST (HttpOnly Session Cookie)
                                     v
+-----------------------------------------------------------------------------------+
|                        APPLICATION / API TIER (Node.js/Express)                   |
|  - Auth Middleware (Session verification, role checking)                          |
|  - Domain Engine (Authoritative pricing, stock guards, state transition engine)   |
|  - Input Validation (Zod schemas, field error sanitization)                       |
+-----------------------------------------------------------------------------------+
                                     |
                          Prisma Client (SQL queries & $transactions)
                                     v
+-----------------------------------------------------------------------------------+
|                           DATA TIER (PostgreSQL Database)                         |
|  - Relations & Referential Integrity (FKs, Cascade Delete)                        |
|  - Check Constraints (quantity > 0, stock >= 0, price >= 0)                       |
|  - Acid Transactions ($transaction for order placement & stock decrements)        |
+-----------------------------------------------------------------------------------+
```

### 1.2 Enforcement of Business Rules
A foundational design principle of the system is that **all business rules are strictly enforced on the server-side**. The frontend provides optimistic UX indicators and client-side pre-validation for responsive feedback, but the backend is the sole source of truth:
- **Pricing:** Line totals and order grand totals are computed authoritatively on the server from current catalog prices in the database; any client-provided price or total is ignored.
- **Stock & Atomicity:** Stock availability checks and stock decrements are executed within a single database transaction (`prisma.$transaction`) alongside order creation.
- **Authorization & Ownership:** Endpoint access controls (`requireAuth`, `requireRole`) and record ownership filters (`where: { customerId: session.userId }`) are enforced before any data manipulation.

---

## 2. Data Model & Persistence Architecture

### 2.1 Entity Relationship Model
The data model extends the five Sprint 1 entities (`User`, `Session`, `Product`, `Order`, `OrderItem`) with Sprint 2 audit history (`OrderStatusHistory`) and additive columns (`NFR-08`) as specified in `docs/sprints/sprint-2/data-and-state-model.md`:

```mermaid
erDiagram
    USER ||--o{ SESSION : "has active"
    USER ||--o{ ORDER : "places (as Customer)"
    USER ||--o{ ORDER : "accepts / rejects (as Operator)"
    USER ||--o{ PRODUCT : "updates (as Operator)"
    USER ||--o{ ORDER_STATUS_HISTORY : "records transition"
    ORDER ||--|{ ORDER_ITEM : "contains lines"
    ORDER ||--|{ ORDER_STATUS_HISTORY : "tracks transitions"
    PRODUCT ||--o{ ORDER_ITEM : "referenced in"

    USER {
        int id PK
        string email UK
        string passwordHash
        string name
        enum role "CUSTOMER | OPERATOR"
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    SESSION {
        string id PK
        int userId FK
        string tokenHash UK
        datetime expiresAt
        datetime createdAt
    }

    PRODUCT {
        int id PK
        string name "UK LOWER(name)"
        string description
        int priceMinor "CHECK > 0"
        int stockQuantity "CHECK >= 0"
        boolean isActive
        datetime createdAt
        datetime updatedAt
        int updatedByOperatorId FK "nullable"
    }

    ORDER {
        int id PK
        int customerId FK
        enum status "PLACED | ACCEPTED | PREPARING | READY | COMPLETED | REJECTED | CANCELLED"
        enum paymentStatus "UNPAID | PAID | FAILED"
        int totalMinor "CHECK >= 0"
        datetime createdAt
        datetime acceptedAt
        int acceptedByOperatorId FK
        datetime paidAt "nullable"
        string paymentReference "nullable"
        string rejectionReason "nullable"
        datetime rejectedAt "nullable"
        int rejectedByOperatorId FK "nullable"
        datetime cancelledAt "nullable"
    }

    ORDER_ITEM {
        int id PK
        int orderId FK
        int productId FK
        int quantity "CHECK > 0 AND <= 10"
        int unitPriceAtOrder "CHECK >= 0"
    }

    ORDER_STATUS_HISTORY {
        int id PK
        int orderId FK
        enum fromStatus "nullable"
        enum toStatus "OrderStatus"
        int changedByUserId FK
        string reason "nullable"
        datetime createdAt
    }
```

### 2.2 Entity Definitions & Field Constraints

#### Entity: `User`
- `id` (Int, Primary Key, Autoincrement)
- `email` (String, Unique, Not Null, Normalized to lowercase)
- `passwordHash` (String, Not Null — salted bcrypt hash, never exposed to API)
- `name` (String, Not Null)
- `role` (Enum: `CUSTOMER`, `OPERATOR`, Not Null)
- `isActive` (Boolean, Default: `true`, Not Null)
- `createdAt` (DateTime, Default: `now()`)
- `updatedAt` (DateTime, Auto-updated)

#### Entity: `Session`
- `id` (String, Primary Key, UUIDv4)
- `userId` (Int, Foreign Key referencing `User.id`, `onDelete: Cascade`, Not Null)
- `tokenHash` (String, Unique, Not Null — SHA-256 hash of the raw cookie token)
- `expiresAt` (DateTime, Not Null — absolute expiration timestamp, e.g. 8 hours)
- `createdAt` (DateTime, Default: `now()`)

#### Entity: `Product`
- `id` (Int, Primary Key, Autoincrement)
- `name` (String, Not Null, Unique case-insensitive functional index on `LOWER(name)`, length `1..100`)
- `description` (String, Nullable)
- `priceMinor` (Int, Not Null, CHECK `priceMinor > 0` — unit price in satang `1..10_000_000` per `F-06`)
- `stockQuantity` (Int, Not Null, CHECK `stockQuantity >= 0` — physical inventory count `0..100_000`)
- `isActive` (Boolean, Default: `true`, Not Null — catalog visibility flag)
- `createdAt` (DateTime, Default: `now()`)
- `updatedAt` (DateTime, `@updatedAt`)
- `updatedByOperatorId` (Int, Foreign Key referencing `User.id`, Nullable — Sprint 2 catalog audit attribution)

#### Entity: `Order`
- `id` (Int, Primary Key, Autoincrement)
- `customerId` (Int, Foreign Key referencing `User.id`, Not Null — record owner)
- `status` (Enum: `PLACED`, `ACCEPTED`, `PREPARING`, `READY`, `COMPLETED`, `REJECTED`, `CANCELLED`, Not Null, Default: `PLACED`)
- `paymentStatus` (Enum: `UNPAID`, `PAID`, `FAILED`, Not Null, Default: `UNPAID`)
- `totalMinor` (Int, Not Null, CHECK `totalMinor >= 0` — authoritative order total in minor units)
- `createdAt` (DateTime, Default: `now()`)
- `acceptedAt` (DateTime, Nullable — timestamp when operator accepted order)
- `acceptedByOperatorId` (Int, Foreign Key referencing `User.id`, Nullable — operator audit link)
- `paidAt` (DateTime, Nullable — timestamp of simulated payment confirmation `F-09`)
- `paymentReference` (String, Nullable — server-generated synthetic reference `SIM-<id>-...`)
- `rejectionReason` (String, Nullable — required trimmed `1..200` char operator reason `F-07`)
- `rejectedAt` (DateTime, Nullable — timestamp of operator rejection)
- `rejectedByOperatorId` (Int, Foreign Key referencing `User.id`, Nullable)
- `cancelledAt` (DateTime, Nullable — timestamp of customer cancellation `F-07`)

#### Entity: `OrderItem`
- `id` (Int, Primary Key, Autoincrement)
- `orderId` (Int, Foreign Key referencing `Order.id`, `onDelete: Cascade`, Not Null)
- `productId` (Int, Foreign Key referencing `Product.id`, Not Null)
- `quantity` (Int, Not Null, CHECK `quantity > 0 AND quantity <= 10`)
- `unitPriceAtOrder` (Int, Not Null, CHECK `unitPriceAtOrder >= 0` — immutable price snapshot)

#### Entity: `OrderStatusHistory` (Sprint 2 — `F-07`, `F-08`)
- `id` (Int, Primary Key, Autoincrement)
- `orderId` (Int, Foreign Key referencing `Order.id`, `onDelete: Cascade`, Not Null)
- `fromStatus` (Enum `OrderStatus`, Nullable — `null` on initial `PLACED` entry)
- `toStatus` (Enum `OrderStatus`, Not Null)
- `changedByUserId` (Int, Foreign Key referencing `User.id`, Not Null)
- `reason` (String, Nullable — populated on rejections or audit notes)
- `createdAt` (DateTime, Default: `now()`, ordered ascending for `statusHistory` timelines)

### 2.3 Database Setup, Migrations & Idempotent Seed
- **Migrations (`NFR-08`):** Managed strictly via forward/additive Prisma Migrate scripts in `server/prisma/migrations/` (zero `DROP TABLE`/`DROP COLUMN`). Sprint 2 migration extends enums, adds nullable/defaulted columns, and backfills `OrderStatusHistory` for existing Sprint 1 orders (`docs/sprints/sprint-2/data-and-state-model.md`).
- **Seed Procedure:** Script `server/prisma/seed.ts` is fully **idempotent** (utilizing Prisma `upsert`). Executing `npm run seed` repeatedly will not create duplicate entries or violate unique constraints.
- **Initial Seed Dataset:**
  - $\ge 3$ Customers: `customer1@example.com`, `customer2@example.com`, `customer3@example.com`
  - $\ge 2$ Operators: `operator1@example.com`, `operator2@example.com`
  - $\ge 8$ Products: Includes active in-stock merchandise (Hoodie, T-Shirt, Notebook, Mug, Water Bottle, Cap), $\ge 1$ item with `stockQuantity = 0` (Pen Set - Out of Stock), and $\ge 1$ item with `isActive = false` (Discontinued Tote Bag).
  - Pre-hashed passwords via bcrypt (work factor 10). Seed configuration is sourced from environment variables; zero plain secrets in Git.

---

## 3. UI Conventions & Navigation Structure

### 3.1 Role-Based Screen Navigation
The user interface displays an authenticated application shell that adapts its top navigation bar dynamically based on the current user's role:

| Route Path | Accessible Role(s) | Screen / Purpose |
|---|---|---|
| `/login` | Public (Unauthenticated) | Clean authentication form (email & password). Redirects authenticated users. |
| `/catalog` | `CUSTOMER` (and `OPERATOR` read-only) | Grid of merchandise items, price in THB, stock availability badges, and quantity selectors. |
| `/cart` | `CUSTOMER` only | Review selected line items, modify quantities, view estimated total, submit order. |
| `/my-orders` | `CUSTOMER` only | Table of the customer's personal orders with status badges and creation dates. |
| `/orders/:id` | `CUSTOMER` (own order) / `OPERATOR` | Detailed breakdown of items, price snapshots, `statusHistory` timeline, payment badge, Cancel (`PLACED`), simulated Pay (`ACCEPTED`/`PREPARING`/`READY`), and Digital Counter Receipt (`PAID`). |
| `/operator/orders` | `OPERATOR` only | Incoming & active order queue with `paymentStatus` badge, Accept/Reject (`reason` modal), and valid next-step fulfillment action (`Start Preparing`, `Mark Ready`, `Complete`). |
| `/operator/catalog` | `OPERATOR` only | Manage Catalog screen (`F-06`): list active + inactive products, Create/Edit form with field validation, stock edits, and Activate/Deactivate toggle. |

### 3.2 Standard UI Component States
All data-fetching and mutating views implement four standard visual states:
- **Idle State:** Default populated state with clean typography and actionable buttons.
- **Loading State:** Disabled buttons with animated spinner / text ("Submitting order...", "Authenticating..."). Skeletons or spinners for data fetches.
- **Empty State:** Distinct, helpful message when no data exists (e.g., "You have not placed any orders yet. Visit the Catalog to get started.").
- **Error State:** User-friendly alert banner displaying actionable feedback (e.g., "Insufficient stock for UniMerch Hoodie. Available: 2"). Never reveals raw database or server error traces.

---

## 4. API Conventions & Error Handling

### 4.1 Request & Response Format
All API endpoints adhere to standard REST conventions over HTTP, exchanging JSON payloads:
- Headers: `Content-Type: application/json`, `Accept: application/json`
- Credentials: `credentials: "include"` for cross-origin browser requests with session cookies.

### 4.2 Standard Endpoints (Sprint 1)

| Method | Endpoint | Allowed Role | Purpose |
|---|---|---|---|
| `POST` | `/api/auth/login` | Public | Authenticate user, issue HttpOnly session cookie, return user profile. |
| `POST` | `/api/auth/logout` | Authenticated | Invalidate server session, clear session cookie. |
| `GET` | `/api/auth/me` | Authenticated | Retrieve current session user profile (`id`, `name`, `email`, `role`). |
| `GET` | `/api/products` | Authenticated | Retrieve active and available catalog items with prices and stock status. |
| `POST` | `/api/orders` | `CUSTOMER` | Submit new multi-line order with server pricing and atomic stock deduction. |
| `GET` | `/api/orders` | `CUSTOMER` | List historical orders owned by authenticated customer. |
| `GET` | `/api/orders/:id` | `CUSTOMER` (own) / `OPERATOR` | Retrieve full order details, line items, payment/reject metadata, and `statusHistory`. |
| `GET` | `/api/operator/orders` | `OPERATOR` | List incoming/active orders queue, sorted chronologically. |
| `PATCH` | `/api/operator/orders/:id/accept` | `OPERATOR` | Transition order status `PLACED -> ACCEPTED`. |

### 4.2.1 Sprint 2 Endpoints (`F-06`–`F-09`)

| Method | Endpoint | Allowed Role | Purpose |
|---|---|---|---|
| `GET` | `/api/operator/products` | `OPERATOR` | List all catalog products (including `isActive: false`) sorted by `name ASC` (`F-06`). |
| `POST` | `/api/operator/products` | `OPERATOR` | Create a new product with validated integer `priceMinor` (`> 0`) and `stockQuantity` (`>= 0`) (`F-06`). |
| `PATCH` | `/api/operator/products/:id` | `OPERATOR` | Update product details, price, stock, or toggle `isActive` (`F-06`). |
| `POST` | `/api/orders/:id/cancel` | `CUSTOMER` (owner) | Cancel own `PLACED` unpaid order (`PLACED -> CANCELLED`) and restore stock (`F-07`). |
| `POST` | `/api/operator/orders/:id/reject` | `OPERATOR` | Reject `PLACED`/`ACCEPTED` order with `reason` (`1..200` chars) and restore stock (`F-07`). |
| `POST` | `/api/operator/orders/:id/prepare` | `OPERATOR` | Advance fulfillment `ACCEPTED -> PREPARING` (`F-08`). |
| `POST` | `/api/operator/orders/:id/ready` | `OPERATOR` | Advance fulfillment `PREPARING -> READY` (`F-08`). |
| `POST` | `/api/operator/orders/:id/complete` | `OPERATOR` | Complete fulfillment `READY -> COMPLETED` (requires `paymentStatus === 'PAID'`, `F-08`). |
| `POST` | `/api/orders/:id/pay` | `CUSTOMER` (owner) | Execute simulated payment `{ outcome: "SUCCESS" \| "FAIL" }` (`UNPAID`/`FAILED -> PAID`/`FAILED`, `F-09`). |

### 4.3 Safe Error Envelope & HTTP Status Codes
All failure responses return a uniform, safe JSON structure:
```json
{
  "error": "Short human-readable summary",
  "details": [
    { "field": "items[0].quantity", "message": "Quantity must be between 1 and 10" }
  ]
}
```

- `400 Bad Request`: Validation failure (syntax error, non-integer/out-of-range route `:id` via `parsePositiveIntId` per `NFR-07`, non-integer quantity, duplicate items, `priceMinor <= 0`, blank/overlong rejection reason, or quantity out of range $[1, 10]$).
- `401 Unauthorized`: Missing, invalid, or expired session token; invalid login credentials (generic message to prevent user enumeration).
- `403 Forbidden`: Authenticated user lacks the required role for the operation (e.g. Customer calling operator routes, or Operator calling customer order/cancel/pay routes).
- `404 Not Found`: Target record does not exist OR record belongs to another customer (prevents ID enumeration/data leakage).
- `409 Conflict`: Business rule violation (product out of stock, insufficient inventory, duplicate `lower(name)` product, invalid/terminal state transition, concurrent transition conflict, `cancel` on `PAID` order, or `complete` while not `PAID`).
- `500 Internal Server Error`: Unexpected unhandled error. Generic message returned to client; detailed error logged to server stderr (zero stack/Prisma internals exposed).

---

## 5. Role and Permission Matrix

The following matrix defines the exact access rights and preconditions for every Sprint 1 and Sprint 2 operation (verified by `server/tests/sprint-1/authorization.api.test.ts` and Sprint 2 `TEST-49` / `authorization-s2.api.test.ts`):

| Protected Operation | Endpoint | Anonymous | Customer | Operator | Scope, Ownership & State Constraint |
|---|---|:---:|:---:|:---:|---|
| **Login** | `POST /api/auth/login` | Allowed | Allowed | Allowed | Generic `401` on bad credentials or inactive user (`F-01`). |
| **Logout** | `POST /api/auth/logout` | 401 | Allowed | Allowed | Invalidates acting session in DB and clears cookie (`F-01`). |
| **Get Current User** | `GET /api/auth/me` | 401 | Allowed | Allowed | Reads acting user profile without `passwordHash` (`F-01`). |
| **Browse Active Catalog** | `GET /api/products` | Allowed | Allowed | Allowed | Public read-only active items (`isActive = true`) ordered by `name ASC` (`F-02`). |
| **Place Order** | `POST /api/orders` | 401 | **Allowed** | 403 | Bound to `session.userId`; atomic stock check & server pricing (`F-03`). |
| **List My Orders** | `GET /api/orders` | 401 | **Allowed** | 403 | Strict filter: `customerId == session.userId` (`F-04`). |
| **View Order Detail & Timeline** | `GET /api/orders/:id` | 401 | **Conditional** | **Allowed** | `400` on non-int `:id`; Customer: own order only (else `404`); Operator: any order (`F-04`, `F-08`). |
| **List Operator Orders** | `GET /api/operator/orders` | 401 | 403 | **Allowed** | Operator only; chronological queue + `paymentStatus` metadata (`F-05`, `F-08`). |
| **Accept Order** | `PATCH /api/operator/orders/:id/accept` | 401 | 403 | **Allowed** | Operator only; `PLACED -> ACCEPTED` (`409` otherwise; `400` bad `:id`) (`F-05`). |
| **List All Catalog (incl. Inactive)** | `GET /api/operator/products` | 401 | 403 | **Allowed** | Operator only; returns active + inactive products (`F-06`). |
| **Create Catalog Product** | `POST /api/operator/products` | 401 | 403 | **Allowed** | Operator only; `priceMinor > 0`, `stockQuantity >= 0`; duplicate `lower(name)` → `409` (`F-06`). |
| **Update / Toggle Product** | `PATCH /api/operator/products/:id` | 401 | 403 | **Allowed** | Operator only; `400` bad `:id`/fields, `404` missing, `409` duplicate name (`F-06`). |
| **Cancel Order** | `POST /api/orders/:id/cancel` | 401 | **Conditional** | 403 | Customer: own order only (`404` other); only `PLACED` & `paymentStatus !== 'PAID'` (`409` otherwise); restores stock (`F-07`). |
| **Reject Order** | `POST /api/operator/orders/:id/reject` | 401 | 403 | **Allowed** | Operator only; trimmed `reason` `1..200` chars (`400`); `PLACED`/`ACCEPTED` only (`409` otherwise); restores stock (`F-07`). |
| **Start Preparing** | `POST /api/operator/orders/:id/prepare` | 401 | 403 | **Allowed** | Operator only; strictly `ACCEPTED -> PREPARING` (`409` otherwise) (`F-08`). |
| **Mark Ready** | `POST /api/operator/orders/:id/ready` | 401 | 403 | **Allowed** | Operator only; strictly `PREPARING -> READY` (`409` otherwise) (`F-08`). |
| **Complete Order** | `POST /api/operator/orders/:id/complete` | 401 | 403 | **Allowed** | Operator only; strictly `READY -> COMPLETED` AND `paymentStatus === 'PAID'` (`409` otherwise) (`F-08`). |
| **Simulated Payment** | `POST /api/orders/:id/pay` | 401 | **Conditional** | 403 | Customer: own order only (`404` other); status in `{ACCEPTED,PREPARING,READY}` & payment in `{UNPAID,FAILED}` (`409` otherwise) (`F-09`). |
| *Sales Analytics (S3 — `D2-12`)* | `GET /api/operator/analytics` | 401 | 403 | Allowed | Aggregated shop revenue & status statistics (`F-10`). |

### 5.1 Sprint 2 Order Lifecycle & Transition Diagram
All 7×7 `(from, to, actor, paymentStatus)` transition rules are enforced inside atomic `prisma.$transaction` conditional `WHERE` updates (`docs/sprints/sprint-2/data-and-state-model.md`), ensuring concurrent actions (e.g., Customer `/cancel` vs. Operator `/accept`, or double `/pay`) produce exactly one `200 OK` and one `409 Conflict`:

```mermaid
stateDiagram-v2
    [*] --> PLACED
    PLACED --> ACCEPTED : Operator /accept
    PLACED --> REJECTED : Operator /reject + reason (restores stock)
    PLACED --> CANCELLED : Customer /cancel [UNPAID] (restores stock)
    ACCEPTED --> PREPARING : Operator /prepare
    ACCEPTED --> REJECTED : Operator /reject + reason (restores stock)
    PREPARING --> READY : Operator /ready
    READY --> COMPLETED : Operator /complete [paymentStatus == PAID]
    COMPLETED --> [*]
    REJECTED --> [*]
    CANCELLED --> [*]
```

---

## 6. Authentication & Session Lifecycle

### 6.1 Credential Storage & Hashing
- When users are seeded or created, plain text passwords are immediately passed to `bcrypt.hash(password, 10)`.
- The salt is generated uniquely per password.
- Raw password strings are never stored in memory longer than necessary and are never persisted or returned in API responses.

### 6.2 Session Token Generation & Cookie Storage
1. On successful `POST /api/auth/login`:
   - A cryptographically strong pseudo-random 32-byte token is generated using Node.js `crypto.randomBytes(32).toString("hex")`.
   - The token hash is stored in the `Session` database table alongside `userId` and `expiresAt` ($t_{\text{now}} + 8\text{ hours}$).
   - The raw token is sent to the client via an HTTP `Set-Cookie` header:
     ```http
     Set-Cookie: session_token=<token>; Path=/; HttpOnly; SameSite=Lax; Max-Age=28800;
     ```
2. On every incoming authenticated request:
   - Middleware `requireAuth` reads `req.cookies.session_token`.
   - Hashes the token and looks up active session where `expiresAt > now()`.
   - If not found or expired, returns HTTP 401 without private data.
   - If valid, attaches user record (`req.user = { id, email, name, role }`) to request.
3. On `POST /api/auth/logout`:
   - The session row is deleted from the `Session` table in PostgreSQL.
   - The cookie is cleared on the client (`Max-Age=0`).
   - Any further attempt to reuse the token returns HTTP 401.

---

## 7. Configuration & Cloud Deployment Architecture

### 7.1 Environment Variables
All configuration is strictly externalized via environment variables (never committed to repository):

| Variable Name | Description | Example (Development) |
|---|---|---|
| `PORT` | Local HTTP port for Express server | `3000` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/unimerch` |
| `SESSION_SECRET` | Secret key for cookie signing / token salting | `dev-secret-string-replace-in-prod` |
| `CORS_ORIGIN` | Allowed web client origin | `http://localhost:5173` |
| `NODE_ENV` | Runtime environment mode | `development` / `production` |

A clean `.env.example` file is provided in the repository with placeholder values and clear instructions.

### 7.2 Docker & Containerization Suitability
The application is structured for containerized environments:
- Multi-stage Dockerfile for Node.js API (build stage with TypeScript compilation, lightweight production runtime stage).
- Multi-stage Dockerfile or static build for Vite/React frontend.
- Healthcheck endpoint `GET /api/health` available for container orchestrators.

### 7.3 Planned GCP Deployment Architecture (Lab 5 Alignment)
For future deployment in Lab 5:
- **Compute:** Google Cloud Run (serverless container runtime) running the backend API container.
- **Database:** Google Cloud SQL for PostgreSQL (managed relational instance with persistent storage and automatic backups).
- **Secrets:** Google Cloud Secret Manager injecting `DATABASE_URL` and `SESSION_SECRET` securely into Cloud Run environment variables at runtime.
- **Static Hosting:** Cloud Storage + Cloud CDN (or direct static serving through Express) for the React frontend SPA.

# Feature Contract: F-01 — Session Authentication and Role-Based Access Control

**Sprint:** Sprint 1 Baseline  
**Feature ID:** F-01  
**Primary Actors:** Customer, Operator  
**Linked Requirements:** `FR-01`, `FR-02`, `FR-03`, `BR-07`, `BR-08`, `NFR-01`  
**Planned Acceptance Criteria:** `AC-01`, `AC-02`, `AC-03`, `AC-04`, `AC-13`, `AC-17`, `AC-18`  
**STS Test Mappings:** `TEST-01`, `TEST-02`, `TEST-03`, `TEST-04`, `TEST-16`, `TEST-21`, `TEST-22`  

---

## 1. Overview & Business Workflow

`F-01` provides secure, stateful authentication and role segregation across the UniMerch Campus Store platform. The system employs server-side session management backed by PostgreSQL and delivered via cryptographically secure `HttpOnly` session cookies.

### Authentication Lifecycle Flow
1. **Login:** User submits `email` and `password`. The server normalizes the email, retrieves the active user, verifies the password against the bcrypt hash (`saltRounds >= 10`), generates a secure random 32-byte session token, stores the `Session` record in the database with an 8-hour expiration timestamp, and sets an `HttpOnly`, `SameSite=Lax` cookie.
2. **Current Identity (`/me`):** Authenticated requests include the session cookie. Middleware queries the session store, extracts the authenticated `User` record, and returns safe identity fields (`id`, `name`, `email`, `role`). Password hashes and raw tokens are never exposed.
3. **Route Protection (RBAC Middleware):**
   - Requests without a valid, unexpired session cookie to protected routes are rejected immediately with HTTP 401.
   - Requests by authenticated users lacking the required role (e.g. `CUSTOMER` accessing `/api/operator/*`) are rejected with HTTP 403 Forbidden.
4. **Logout:** User submits logout. The server invalidates the session record in PostgreSQL, expires the client cookie, and returns HTTP 200.

---

## 2. Dependencies & Enforced Business Rules

- **Dependencies:** Base schema scaffold and PostgreSQL database connection (`User` and `Session` tables).
- **Enforced Business Rules:**
  - `BR-07` (Secure Credential Storage): Passwords hashed with bcrypt (salt factor $\ge 10$). Plaintext passwords never stored or logged.
  - `BR-08` (Operator Scope and Role Restrictions): Only accounts with role `OPERATOR` can access operator queues and fulfillment actions. Customers calling operator endpoints receive HTTP 403.
  - `NFR-01` (Security & RBAC Enforcement): 100% of protected routes enforce authentication; role violations return HTTP 403; bad credentials return generic HTTP 401 without user enumeration.

---

## 3. Boundary, Negative & Failure Cases

- **Unknown Email / Wrong Password:** Returns identical generic error `HTTP 401 Unauthorized` with `{ "error": "Invalid email or password" }`. No user enumeration possible.
- **Inactive Account:** If `User.isActive = false`, login fails with the same generic HTTP 401.
- **Malformed Input:** Missing email or password returns `HTTP 400 Bad Request` with field validation errors.
- **Expired Session:** If `expiresAt < now()`, the session is treated as non-existent; endpoint returns `HTTP 401`.
- **Session Replay After Logout:** Once logged out, previous cookie tokens return `HTTP 401`.

---

## 4. UI Behavior & View States

- **Login Screen (`/login`):**
  - Email and password input fields with client-side format validation.
  - Loading spinner upon form submission; input disabled during network request.
  - Error alert displaying generic error message on HTTP 401.
- **Authenticated Shell / Navigation Bar:**
  - Displays user name, email, and role badge (`Customer` or `Operator`).
  - Navigation links filtered strictly by role:
    - `CUSTOMER`: "Catalog", "My Orders", "Logout".
    - `OPERATOR`: "Incoming Orders", "Logout".
  - Logout button triggers `POST /api/auth/logout`, redirects to `/login`, and clears cached user context.

---

## 5. API Specification

### 5.1 POST `/api/auth/login`
- **Access:** Public (Unauthenticated)
- **Request Body:**
  ```json
  {
    "email": "customer1@example.com",
    "password": "ValidPassword123!"
  }
  ```
- **Response `200 OK`:** Sets cookie `sid=<token>; HttpOnly; Path=/; SameSite=Lax; Max-Age=28800`.
  ```json
  {
    "user": {
      "id": "usr_c1a2b3c4d5",
      "name": "Jane Doe",
      "email": "customer1@example.com",
      "role": "CUSTOMER"
    }
  }
  ```
- **Error Responses:**
  - `400 Bad Request`: `{ "error": "Validation error", "details": ["Email is required"] }`
  - `401 Unauthorized`: `{ "error": "Invalid email or password" }`

### 5.2 GET `/api/auth/me`
- **Access:** Authenticated (`CUSTOMER` or `OPERATOR`)
- **Headers / Cookie:** `Cookie: sid=<token>`
- **Response `200 OK`:**
  ```json
  {
    "user": {
      "id": "usr_c1a2b3c4d5",
      "name": "Jane Doe",
      "email": "customer1@example.com",
      "role": "CUSTOMER"
    }
  }
  ```
- **Error Response:**
  - `401 Unauthorized`: `{ "error": "Authentication required" }`

### 5.3 POST `/api/auth/logout`
- **Access:** Authenticated
- **Response `200 OK`:** Clears `sid` cookie.
  ```json
  {
    "message": "Logged out successfully"
  }
  ```

---

## 6. Data Model & Database Constraints

```prisma
model User {
  id           String    @id @default(cuid())
  email        String    @unique
  passwordHash String
  name         String
  role         Role      @default(CUSTOMER)
  isActive     Boolean   @default(true)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
  sessions     Session[]
  orders       Order[]   @relation("CustomerOrders")
}

model Session {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  expiresAt DateTime
  createdAt DateTime @default(now())

  @@index([token])
  @@index([userId])
}

enum Role {
  CUSTOMER
  OPERATOR
}
```

---

## 7. Acceptance Criteria (AC)

- **AC-01:** Valid login credentials return HTTP 200, user profile without password hash, and set an `HttpOnly` session cookie.
- **AC-02:** Unknown email or wrong password returns generic HTTP 401 without leaking user existence.
- **AC-03:** Protected routes invoked without a session or with an invalid token return HTTP 401.
- **AC-04:** Calling logout invalidates the session in the database and subsequent calls to `/api/auth/me` return HTTP 401.
- **AC-13:** A user authenticated with `CUSTOMER` role calling operator endpoints receives HTTP 403 Forbidden.
- **AC-17:** A user authenticated with `OPERATOR` role attempting customer-only order creation receives HTTP 403 Forbidden.
- **AC-18:** Deterministic seed populates $\ge 3$ customers and $\ge 2$ operators with bcrypt hashes; password values are never committed to Git.

# Feature Contract: F-02 — Product Catalog & Live Stock Availability

**Sprint:** Sprint 1 Baseline  
**Feature ID:** F-02  
**Primary Actors:** Customer  
**Linked Requirements:** `FR-04`, `BR-01`, `NFR-02`  
**Planned Acceptance Criteria:** `AC-05`, `AC-18`  
**STS Test Mappings:** `TEST-05`, `TEST-06`  

---

## 1. Overview & Business Workflow

`F-02` provides customers with an authoritative, read-only view of merchandise available at the UniMerch Campus Store. All prices are stored and transmitted strictly as integers in minor units (satang: 100 satang = 1.00 THB) to eliminate floating-point rounding inaccuracies.

### Catalog Workflow
1. Customer visits the Store Catalog view (`/catalog`).
2. Client queries `GET /api/products`.
3. Server queries the `Product` table filtering strictly for active products (`isActive = true`), sorted by name or id.
4. Each product displays name, description, price in formatted THB, remaining `stockQuantity`, and an availability badge:
   - "In Stock" (green badge) if `stockQuantity > 0`.
   - "Out of Stock" (red badge) if `stockQuantity == 0`.
5. Products marked inactive (`isActive = false`) in the database are filtered out from the customer catalog query and are never visible or orderable.

---

## 2. Dependencies & Enforced Business Rules

- **Dependencies:** `Product` database table and idempotent seed data.
- **Enforced Business Rules:**
  - `BR-01` (Monetary Representation): All prices (`priceMinor`) are stored strictly as integers in minor currency units (Thai Baht satang). Floating-point arithmetic is strictly prohibited in price storage and calculations.
  - `FR-04` (Browse Active Catalog): Only active items (`isActive = true`) are returned to customer endpoints.

---

## 3. Boundary, Negative & Failure Cases

- **Zero Stock Product:** Included in response with `stockQuantity = 0`; UI displays "Out of Stock" badge and disables the "Add to Cart" button.
- **Inactive Product:** Completely omitted from API response (`isActive = false`).
- **Empty Catalog:** If no active products exist, API returns HTTP 200 with `[]`; UI renders an empty state message ("No products currently available").

---

## 4. UI Behavior & View States

- **Catalog Grid (`/catalog`):**
  - Grid of product cards showing: Product Name, Description, Formatted Price (e.g. `฿250.00` from `25000` satang), Stock Badge, Quantity Selector, and "Add to Cart" button.
  - If `stockQuantity == 0`: Button is disabled with label "Unavailable".
  - Loading State: Skeleton cards while fetching data.
  - Error State: User-friendly error message with retry button if network fails.

---

## 5. API Specification

### 5.1 GET `/api/products`
- **Access:** Public or Authenticated (`CUSTOMER`, `OPERATOR`)
- **Query Parameters:** None in Sprint 1.
- **Response `200 OK`:**
  ```json
  [
    {
      "id": "prod_hoodie01",
      "name": "UniMerch Heavyweight Hoodie",
      "description": "Premium 100% cotton campus hoodie in navy blue.",
      "priceMinor": 75000,
      "stockQuantity": 15,
      "isActive": true
    },
    {
      "id": "prod_mug01",
      "name": "Ceramic Campus Mug",
      "description": "Matte finish ceramic mug with university crest.",
      "priceMinor": 18000,
      "stockQuantity": 0,
      "isActive": true
    }
  ]
  ```
- **Error Responses:**
  - `500 Internal Server Error`: Generic database connection failure payload.

---

## 6. Data Model & Database Constraints

```prisma
model Product {
  id            String      @id @default(cuid())
  name          String
  description   String
  priceMinor    Int         // Integer satang (> 0)
  stockQuantity Int         @default(0) // Integer >= 0
  isActive      Boolean     @default(true)
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  orderItems    OrderItem[]

  // Database check constraints enforced via SQL migrations:
  // CHECK (priceMinor > 0)
  // CHECK (stockQuantity >= 0)
}
```

---

## 7. Acceptance Criteria (AC)

- **AC-05:** Catalog lists all seeded active products with minor-unit integer pricing and real-time stock availability badges. Inactive items are excluded.
- **AC-18:** Running database seed populates $\ge 8$ products (including $\ge 1$ inactive item and $\ge 1$ item with `stockQuantity = 0`) idempotently.

# Feature Contract: F-03 — Multi-Item Order Placement with Server Pricing & Atomic Stock Decrement

**Sprint:** Sprint 1 Baseline  
**Feature ID:** F-03  
**Primary Actors:** Customer  
**Linked Requirements:** `FR-05`, `FR-06`, `BR-01`, `BR-02`, `BR-03`, `BR-06`, `NFR-01`, `NFR-02`, `NFR-05`  
**Planned Acceptance Criteria:** `AC-06`, `AC-07`, `AC-08`, `AC-09`, `AC-10`  
**STS Test Mappings:** `TEST-07`, `TEST-08`, `TEST-09`, `TEST-10`, `TEST-11`, `TEST-12`, `TEST-21`  

---

## 1. Overview & Business Workflow

`F-03` is the transactional core of the UniMerch store. It allows authenticated customers to submit orders containing multiple items. The server guarantees transactional integrity, authoritative pricing, historical price preservation, and atomic inventory reduction.

### Order Submission Workflow
1. Customer selects 1 to $N$ catalog items with quantities ($1 \le \text{qty} \le 10$).
2. Customer reviews cart summary and clicks "Place Order".
3. Client issues `POST /api/orders` sending only an array of `{ productId, quantity }`. Any client-sent prices or totals are strictly ignored.
4. Server initiates an isolated database transaction (`prisma.$transaction`):
   - Validates user session and role (`CUSTOMER`).
   - Validates payload format (checks for empty array, non-integer quantity, duplicate `productId`).
   - Fetches target products by ID from PostgreSQL with row locks.
   - Verifies each product is active (`isActive = true`) and has sufficient inventory (`stockQuantity >= quantity`).
   - Computes line total (`unitPrice * quantity`) and order total in integer satang (`BR-01`, `BR-03`).
   - Creates the `Order` record with status `PLACED`, `customerId = session.userId`, and calculated `totalMinor`.
   - Creates child `OrderItem` records recording `quantity` and snapshotting `unitPriceAtOrder` (`FR-06`).
   - Atomically decrements `stockQuantity` on each ordered product (`BR-02`).
5. Transaction commits. Server responds with HTTP 201 Created and the full order record.
6. If any product is inactive, missing, or has insufficient stock, the transaction is **aborted completely**. Stock remains untouched, and no records are persisted.

---

## 2. Dependencies & Enforced Business Rules

- **Dependencies:** `F-01` (authenticated session), `F-02` (product catalog).
- **Enforced Business Rules:**
  - `BR-01` (Minor-Unit Currency): All prices and totals computed in satang (`Int`).
  - `BR-02` (Atomic Decrement & Rollback): All validation and updates execute inside a single atomic ACID transaction. If one item fails, the whole order rolls back.
  - `BR-03` (Authoritative Server Pricing): Client-supplied prices/totals are discarded; prices are queried from the database at order time.
  - `BR-04` (Order Lifecycle): Initial status is strictly `PLACED`.
  - `BR-06` (Line Constraints): $1 \le \text{quantity} \le 10$. Exactly one line per unique product (no duplicate `productId` in same payload).
  - `FR-06` (Price Snapshot): `OrderItem.unitPriceAtOrder` captures the exact price at order placement time, preserving historical accuracy against future product price modifications.

---

## 3. Boundary, Negative & Failure Cases

- **Empty Items Array:** `POST /api/orders` with `items: []` $\rightarrow$ `HTTP 400 Bad Request`.
- **Invalid Quantity:** `quantity = 0`, `-2`, `1.5`, or `11` $\rightarrow$ `HTTP 400 Bad Request`.
- **Duplicate Product Lines:** Payload containing multiple lines for the same `productId` $\rightarrow$ `HTTP 400 Bad Request`.
- **Insufficient Stock:** Requested quantity exceeds `Product.stockQuantity` $\rightarrow$ `HTTP 400 Bad Request` with `{ "error": "Insufficient stock for product: <name>" }`.
- **Inactive Product:** Payload references an item with `isActive = false` $\rightarrow$ `HTTP 400 Bad Request`.
- **Client Price Tampering:** Payload includes `"price": 1` or `"total": 100` $\rightarrow$ Server ignores client values and calculates true total from database.
- **Role Violation:** User with `OPERATOR` role attempts to place order $\rightarrow$ `HTTP 403 Forbidden`.

---

## 4. UI Behavior & View States

- **Checkout Modal / Screen (`/cart`):**
  - Summary table listing items, quantities, unit prices, line totals, and grand total.
  - "Place Order" button with loading indicator during submission.
  - Immediate visual feedback on failure: specific error alert displaying stockout or validation message.
  - On HTTP 201: Redirect to Order Confirmation screen (`/orders/:id`) displaying order ID, status badge `PLACED`, line items, and pickup instructions.

---

## 5. API Specification

### 5.1 POST `/api/orders`
- **Access:** Authenticated (`CUSTOMER` only)
- **Headers:** `Cookie: sid=<token>`, `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "items": [
      {
        "productId": "prod_hoodie01",
        "quantity": 2
      },
      {
        "productId": "prod_pen01",
        "quantity": 3
      }
    ]
  }
  ```
- **Response `201 Created`:**
  ```json
  {
    "order": {
      "id": "ord_a1b2c3d4",
      "customerId": "usr_c1a2b3c4d5",
      "status": "PLACED",
      "totalMinor": 165000,
      "createdAt": "2026-11-22T08:30:00.000Z",
      "acceptedAt": null,
      "acceptedByOperatorId": null,
      "items": [
        {
          "id": "item_111",
          "productId": "prod_hoodie01",
          "productName": "UniMerch Heavyweight Hoodie",
          "quantity": 2,
          "unitPriceAtOrder": 75000,
          "lineTotalMinor": 150000
        },
        {
          "id": "item_222",
          "productId": "prod_pen01",
          "productName": "Engraved UniMerch Ballpoint Pen",
          "quantity": 3,
          "unitPriceAtOrder": 5000,
          "lineTotalMinor": 15000
        }
      ]
    }
  }
  ```
- **Error Responses:**
  - `400 Bad Request`: `{ "error": "Insufficient stock for product: UniMerch Heavyweight Hoodie" }`
  - `401 Unauthorized`: `{ "error": "Authentication required" }`
  - `403 Forbidden`: `{ "error": "Operators cannot place customer orders" }`

---

## 6. Data Model & Database Constraints

```prisma
model Order {
  id                   String      @id @default(cuid())
  customerId           String
  customer             User        @relation("CustomerOrders", fields: [customerId], references: [id])
  status               OrderStatus @default(PLACED)
  totalMinor           Int         // Computed strictly on server
  createdAt            DateTime    @default(now())
  acceptedAt           DateTime?
  acceptedByOperatorId String?
  items                OrderItem[]

  @@index([customerId])
  @@index([status])
}

model OrderItem {
  id               String   @id @default(cuid())
  orderId          String
  order            Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  productId        String
  product          Product  @relation(fields: [productId], references: [id])
  quantity         Int      // Constraint: 1 <= quantity <= 10
  unitPriceAtOrder Int      // Snapshot of Product.priceMinor at purchase time

  @@unique([orderId, productId])
}

enum OrderStatus {
  PLACED
  ACCEPTED
}
```

---

## 7. Acceptance Criteria (AC)

- **AC-06:** Given authenticated customer and valid multi-item payload with sufficient stock, server atomically creates order with status `PLACED`, snapshots item prices (`unitPriceAtOrder`), decrements product inventory, and returns HTTP 201.
- **AC-07:** Client-supplied totals, unit prices, or line prices are ignored; server computes authoritative total from database prices.
- **AC-08:** Payloads with empty items, zero quantity, negative quantity, quantity $> 10$, or duplicate product IDs are rejected with HTTP 400 and create no records.
- **AC-09:** If any item is inactive or has insufficient stock, server aborts transaction with HTTP 400 and leaves inventory completely unchanged.
- **AC-10:** Subsequent changes to product catalog prices do not alter historical orders or their line item unit prices.

# Feature Contract: F-04 — Customer Order History & Ownership Isolation

**Sprint:** Sprint 1 Baseline  
**Feature ID:** F-04  
**Primary Actors:** Customer  
**Linked Requirements:** `FR-07`, `FR-08`, `BR-05`, `NFR-01`, `NFR-02`  
**Planned Acceptance Criteria:** `AC-11`, `AC-12`  
**STS Test Mappings:** `TEST-13`, `TEST-14`, `TEST-15`  

---

## 1. Overview & Business Workflow

`F-04` enables authenticated customers to view their purchase history and track the fulfillment status of their orders. A core security requirement is **ownership isolation**: customers can only query orders associated with their own authenticated session ID. Attempts to query orders belonging to other customers are rejected with HTTP 404 (Not Found) without confirming the order's existence, preventing data leakage or user enumeration.

### Order History Workflow
1. Customer navigates to "My Orders" (`/orders`).
2. Client queries `GET /api/orders`.
3. Server identifies customer from session cookie (`session.userId`) and queries the `Order` table strictly filtered by `customerId = session.userId`, sorted newest first (`createdAt DESC`).
4. Response returns a summary list of orders (ID, date, status, total).
5. Customer clicks on a specific order to view details (`/orders/:id`).
6. Client queries `GET /api/orders/:id`.
7. Server queries the order by ID. If the order does not exist OR `order.customerId !== session.userId`, the server returns HTTP 404 with a generic error message.
8. If ownership matches, the server returns full order details including line items, snapshot unit prices, and status.

---

## 2. Dependencies & Enforced Business Rules

- **Dependencies:** `F-01` (authenticated session), `F-03` (placed orders).
- **Enforced Business Rules:**
  - `BR-05` (Customer Order Ownership Isolation): A customer can only access order records where `customerId == req.session.userId`.
  - `NFR-01` (Security & Data Isolation): Attempting to access an order belonging to another customer must return `HTTP 404 Not Found` with an empty/generic error payload. The server must never return HTTP 403 or confirm the order ID exists for another customer.

---

## 3. Boundary, Negative & Failure Cases

- **Cross-Customer Order Access:** Customer A attempts to access Customer B's order (`GET /api/orders/ord_customer_b`) $\rightarrow$ `HTTP 404 Not Found` with `{ "error": "Order not found" }`.
- **Non-Existent Order:** `GET /api/orders/ord_nonexistent` $\rightarrow$ `HTTP 404 Not Found`.
- **Unauthenticated Access:** Request without session cookie $\rightarrow$ `HTTP 401 Unauthorized`.
- **Empty Order History:** Customer with no orders receives `HTTP 200` with `[]`; UI renders friendly empty state ("You haven't placed any orders yet").

---

## 4. UI Behavior & View States

- **My Orders List (`/orders`):**
  - Table of past orders: Order ID, Placement Date/Time, Status Badge (`PLACED` in blue, `ACCEPTED` in green), Total Amount (formatted THB), and "View Details" link.
  - Sorted newest first.
  - Empty State: Message with link back to catalog ("No orders found. Start shopping!").
- **Order Detail View (`/orders/:id`):**
  - Order header with status badge, creation date, and accepted timestamp (if accepted).
  - Detailed line items table: Product Name, Snapshot Unit Price, Quantity, Line Total.
  - Grand total summary in formatted THB.
  - "Back to Orders" navigation button.

---

## 5. API Specification

### 5.1 GET `/api/orders`
- **Access:** Authenticated (`CUSTOMER` only)
- **Headers:** `Cookie: sid=<token>`
- **Response `200 OK`:**
  ```json
  [
    {
      "id": "ord_a1b2c3d4",
      "status": "PLACED",
      "totalMinor": 165000,
      "createdAt": "2026-11-22T08:30:00.000Z",
      "acceptedAt": null,
      "itemCount": 2
    }
  ]
  ```

### 5.2 GET `/api/orders/:id`
- **Access:** Authenticated (`CUSTOMER` matching order ownership)
- **Headers:** `Cookie: sid=<token>`
- **Response `200 OK`:**
  ```json
  {
    "id": "ord_a1b2c3d4",
    "customerId": "usr_c1a2b3c4d5",
    "status": "PLACED",
    "totalMinor": 165000,
    "createdAt": "2026-11-22T08:30:00.000Z",
    "acceptedAt": null,
    "acceptedByOperatorId": null,
    "items": [
      {
        "id": "item_111",
        "productId": "prod_hoodie01",
        "productName": "UniMerch Heavyweight Hoodie",
        "quantity": 2,
        "unitPriceAtOrder": 75000,
        "lineTotalMinor": 150000
      }
    ]
  }
  ```
- **Error Responses:**
  - `401 Unauthorized`: `{ "error": "Authentication required" }`
  - `404 Not Found`: `{ "error": "Order not found" }` (Returned for non-existent IDs and cross-customer IDs alike)

---

## 6. Data Model & Database Constraints

- Reuses `Order` and `OrderItem` models specified in `F-03`.
- Relies on database foreign key index on `Order.customerId` for high-performance scoped lookups.

---

## 7. Acceptance Criteria (AC)

- **AC-11:** Given authenticated customer, calling `GET /api/orders` returns only orders belonging to that customer, sorted newest first with complete totals.
- **AC-12:** Given Customer A, calling `GET /api/orders/:id` for an order belonging to Customer B returns HTTP 404 and leaks no metadata.

# Feature Contract: F-05 — Operator Order Queue & Single-Step Acceptance

**Sprint:** Sprint 1 Baseline  
**Feature ID:** F-05  
**Primary Actors:** Operator  
**Linked Requirements:** `FR-09`, `FR-10`, `BR-04`, `BR-08`, `NFR-01`  
**Planned Acceptance Criteria:** `AC-13`, `AC-14`, `AC-15`, `AC-16`  
**STS Test Mappings:** `TEST-16`, `TEST-17`, `TEST-18`, `TEST-19`, `TEST-20`  

---

## 1. Overview & Business Workflow

`F-05` implements the store operator's order processing workflow for Sprint 1. Operators monitor incoming customer orders and accept them for preparation. The system enforces strict role-based authorization and state machine transition guards: only orders in the `PLACED` status can transition to `ACCEPTED`. Any invalid or duplicate transition attempt is rejected with HTTP 409 Conflict.

### Operator Workflow
1. Operator logs in and accesses the "Incoming Orders" view (`/operator/orders`).
2. Client queries `GET /api/operator/orders`.
3. Server verifies operator session (`role === 'OPERATOR'`).
4. Server retrieves orders with status `PLACED`, ordered chronologically (oldest first: `createdAt ASC`) to prioritize first-come-first-served fulfillment.
5. Operator reviews order lines, customer email, and total, and clicks "Accept Order".
6. Client issues `PATCH /api/operator/orders/:id/accept`.
7. Server validates order state:
   - If order is not found $\rightarrow$ `HTTP 404 Not Found`.
   - If order is already in status `ACCEPTED` (or any non-PLACED state) $\rightarrow$ `HTTP 409 Conflict`.
   - If order is in status `PLACED`:
     - Updates `status` to `ACCEPTED`.
     - Records `acceptedAt = now()`.
     - Records `acceptedByOperatorId = session.userId`.
8. Server responds with HTTP 200 OK and updated order payload.

---

## 2. Dependencies & Enforced Business Rules

- **Dependencies:** `F-01` (operator session), `F-03` (placed orders).
- **Enforced Business Rules:**
  - `BR-04` (Order Lifecycle): In Sprint 1, the only allowed status transition is `PLACED -> ACCEPTED`. Any attempt to transition an already accepted order must return `HTTP 409 Conflict`.
  - `BR-08` (Operator Scope and Role Restrictions): Only authenticated users with role `OPERATOR` are authorized to list incoming orders or trigger the accept transition. Requests by a `CUSTOMER` must be rejected with `HTTP 403 Forbidden`.

---

## 3. Boundary, Negative & Failure Cases

- **Role Violation:** Customer attempts to call `GET /api/operator/orders` or `PATCH /api/operator/orders/:id/accept` $\rightarrow$ `HTTP 403 Forbidden`.
- **Double Acceptance:** Operator calls accept on an order that is already `ACCEPTED` $\rightarrow$ `HTTP 409 Conflict` with `{ "error": "Order is already accepted" }`. Order data and timestamps remain unchanged.
- **Unauthenticated Call:** Operator endpoint called without session cookie $\rightarrow$ `HTTP 401 Unauthorized`.
- **Non-Existent Order:** `PATCH /api/operator/orders/invalid_id/accept` $\rightarrow$ `HTTP 404 Not Found`.

---

## 4. UI Behavior & View States

- **Operator Incoming Orders Queue (`/operator/orders`):**
  - Queue table listing pending orders: Order ID, Customer Email, Placement Time, Elapsed Time, Total Items, Grand Total, and an "Accept Order" action button.
  - Sorted oldest first (`createdAt ASC`).
  - "Accept Order" button triggers immediate optimistic UI state update with disabled loading spinner.
  - Upon successful acceptance, order disappears from the `PLACED` queue and moves to an "Accepted Today" summary section or displays confirmation toast.
  - Empty Queue: Friendly alert ("All caught up! No pending incoming orders.").

---

## 5. API Specification

### 5.1 GET `/api/operator/orders`
- **Access:** Authenticated (`OPERATOR` only)
- **Headers:** `Cookie: sid=<token>`
- **Response `200 OK`:**
  ```json
  [
    {
      "id": "ord_a1b2c3d4",
      "customerId": "usr_c1a2b3c4d5",
      "customerEmail": "customer1@example.com",
      "status": "PLACED",
      "totalMinor": 165000,
      "createdAt": "2026-11-22T08:30:00.000Z",
      "items": [
        {
          "productName": "UniMerch Heavyweight Hoodie",
          "quantity": 2,
          "unitPriceAtOrder": 75000
        }
      ]
    }
  ]
  ```
- **Error Responses:**
  - `401 Unauthorized`: Missing or invalid session.
  - `403 Forbidden`: User role is `CUSTOMER`.

### 5.2 PATCH `/api/operator/orders/:id/accept`
- **Access:** Authenticated (`OPERATOR` only)
- **Headers:** `Cookie: sid=<token>`
- **Response `200 OK`:**
  ```json
  {
    "order": {
      "id": "ord_a1b2c3d4",
      "status": "ACCEPTED",
      "acceptedAt": "2026-11-22T08:35:12.000Z",
      "acceptedByOperatorId": "usr_op111222"
    }
  }
  ```
- **Error Responses:**
  - `403 Forbidden`: User role is `CUSTOMER`.
  - `404 Not Found`: Order ID does not exist.
  - `409 Conflict`: Order is not in `PLACED` status (`{ "error": "Order cannot be accepted from current status" }`).

---

## 6. Data Model & Database Constraints

- Updates `Order.status`, `Order.acceptedAt`, and `Order.acceptedByOperatorId`.
- Database index on `Order.status` ensures efficient filtering for the operator incoming queue.

---

## 7. Acceptance Criteria (AC)

- **AC-13:** Calling operator endpoints (`GET /api/operator/orders` or `PATCH /api/operator/orders/:id/accept`) as a user with role `CUSTOMER` returns HTTP 403 Forbidden.
- **AC-14:** Calling `GET /api/operator/orders` as an operator returns all incoming orders with status `PLACED`, ordered chronologically (oldest first).
- **AC-15:** Given an order in `PLACED` status, calling `PATCH /api/operator/orders/:id/accept` transitions status to `ACCEPTED`, records `operatorId` and `acceptedAt` timestamp, and returns HTTP 200.
- **AC-16:** Calling `PATCH /api/operator/orders/:id/accept` on an already accepted order returns HTTP 409 Conflict and leaves database records unchanged.

# Feature Contract: F-06 — Operator Catalog & Stock Management

**Sprint:** Sprint 2
**Feature ID:** F-06
**Primary Actors:** Operator
**Linked Requirements:** `FR-08`, `BR-04`, `BR-09`, `NFR-01`, `NFR-07`
**Planned Acceptance Criteria:** `AC-19`–`AC-24`

---

## 1. Feature SDS & Business Workflow
1. Operator opens "Manage Catalog" (`/operator/catalog`) and loads `GET /api/operator/products` (returns active + inactive products ordered by `name ASC`).
2. Operator creates a product (`POST /api/operator/products`) or updates an existing product (`PATCH /api/operator/products/:id`).
3. Server validates session (`OPERATOR` only), trims/checks `name` (1–100 chars, case-insensitive unique), `priceMinor` (integer `1..10_000_000`), `stockQuantity` (integer `0..100_000`), and `isActive` (boolean).
4. Server stamps `updatedAt = now()` and `updatedByOperatorId = session.userId`.
5. No hard delete exists; deactivation sets `isActive = false`, hiding the product from customer ordering (`GET /api/products` / `POST /api/orders`) while leaving historical `OrderItem.unitPriceAtOrder` snapshots untouched (`BR-04`, `BR-09`).

## 2. Validation, Boundaries & Error Responses
- Unauthenticated → `401 Unauthorized` (`{ "error": "Authentication required" }`).
- Customer role → `403 Forbidden` (`{ "error": "Operator access required" }`).
- Non-integer `:id` → `400 Bad Request` (`{ "error": "Invalid product ID" }`, `NFR-07`).
- Non-existent `:id` → `404 Not Found` (`{ "error": "Product not found" }`).
- Invalid fields (empty/long name, `priceMinor <= 0` or float, `stockQuantity < 0` or float, invalid `isActive`) → `400 Bad Request` with `{ "error": "...", "fields": { ... } }`; nothing persisted.
- Duplicate `lower(name)` → `409 Conflict` (`{ "error": "Product name already exists" }`).

## 3. API Definitions
- `GET /api/operator/products` (`OPERATOR`) → `200 OK`: `{ "products": Product[] }` (all products, including `isActive: false`).
- `POST /api/operator/products` (`OPERATOR`) → Body `{ name, description?, priceMinor, stockQuantity, isActive? }` → `201 Created`: `{ "product": Product }`.
- `PATCH /api/operator/products/:id` (`OPERATOR`) → Body partial `{ name?, description?, priceMinor?, stockQuantity?, isActive? }` → `200 OK`: `{ "product": Product }`.

## 4. UI & Data Layer
- **UI:** Operator-only "Manage Catalog" tab with table (including Inactive badge), Create/Edit form displaying field-level server errors, Activate/Deactivate toggle, loading/empty/error/busy states.
- **Data:** `Product` adds `updatedAt DateTime @updatedAt`, `updatedByOperatorId Int?`, unique functional index on `LOWER(name)`, and `CHECK (priceMinor > 0 AND stockQuantity >= 0)`.

## 5. Numbered Acceptance Criteria
- **AC-19 (`FR-08`):** Operator creates a valid product → `201 Created`, persisted, visible in operator and customer catalogs.
- **AC-20 (`FR-08`, `BR-09`, `NFR-07`):** Invalid inputs (empty name, price `0`/float, negative stock, duplicate name) → `400`/`409`, nothing stored.
- **AC-21 (`FR-08`, `BR-04`, `BR-09`):** Operator updates price/stock/name; subsequent reads reflect changes while existing `OrderItem.unitPriceAtOrder` snapshots remain unchanged.
- **AC-22 (`FR-08`, `BR-09`):** Deactivating a product (`isActive = false`) excludes it from `GET /api/products` and blocks new orders (`400`), leaving existing orders intact.
- **AC-23 (`NFR-01`):** `CUSTOMER` on `/api/operator/products*` → `403`; unauthenticated → `401`.
- **AC-24 (`FR-08`):** Manage Catalog UI supports create, edit, activate/deactivate, and displays server validation errors.

## 6. Revision Log
| Date | Commit | Author | Reason |
|---|---|---|---|
| 2026-12-10 | Initial D2-03 | Cl (`@ClemDelGh`) | Baseline Sprint 2 contract for `F-06`. |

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

# Feature Contract: F-11 — Catalog Search & Order Filtering (**P1 Stretch**)

**Sprint:** Sprint 3 (`D2-14`, Stretch)
**Feature ID:** `F-11`
**Priority:** `P1` Stretch
**Primary Actors:** `CUSTOMER`, `OPERATOR`
**Linked Requirements:** `FR-13`, `BR-05`, `BR-08`, `BR-14`, `NFR-07`
**Planned Acceptance Criteria:** `AC-44`–`AC-46`

---

## 1. Feature SDS & Business Workflow
1. **Customer & Public Product Keyword Search (`GET /api/products?q=`):**
   - When `?q=<keyword>` is supplied, matches active products (`isActive = true`) where `name` or `description` contains `q` (case-insensitive, trimmed, max 100 chars).
   - Preserves backward compatibility: bare `GET /api/products` returns all active products ordered `name ASC`.
2. **Operator Order Search & Filtering (`GET /api/operator/orders`):**
   - Extends optional query parameters (`?scope=active`, `?status=PLACED|ACCEPTED|...`, `?email=<substring>`, `?from=YYYY-MM-DD`, `?to=YYYY-MM-DD`).
   - Preserves backward compatibility with Sprint 1 `TEST-17` (bare `GET /api/operator/orders` without params returns `PLACED` orders only).
3. **Customer Personal Order Status Filter (`GET /api/orders?status=`):**
   - Strictly scoped to `customerId === session.userId` (`BR-05`) and optional `status` enum filter.

---

## 2. Validation & Error Responses
- Invalid `status` query value (not in 7 canonical `OrderStatus` values) or invalid `from`/`to` dates (`from > to`) → `400 Bad Request` (`NFR-07`).
- Overlong `?q` (`> 100` chars) → `400 Bad Request`.
- Cross-customer filter injection ignored on customer routes (`401`/`403`/`customerId = session.userId` enforced server-side).

---

## 3. UI & Navigation
- `Catalog.tsx`: search input bar with live/submit filtering and Clear button (retaining quantity clamp & add-to-cart).
- `OperatorOrders.tsx`: status dropdown + customer email filter bar triggering `getOperatorOrders(...)`.

---

## 4. Numbered Acceptance Criteria
- **AC-44 (`FR-13`):** `GET /api/products?q=` filters active products case-insensitively by name/description while leaving `GET /api/products` unmodified.
- **AC-45 (`FR-13`, `BR-05`, `BR-08`):** `GET /api/operator/orders` & `GET /api/orders` support valid `status`/date/email filters cleanly, returning `400` on invalid filter params and preserving ownership/role boundaries.
- **AC-46 (`FR-13`):** Catalog search input & Operator queue filters update displayed rows smoothly and provide clear empty-search states.

# Feature Contract: F-12 — Hardening, Responsive Viewports & Latency Verification (**P1 Stretch**)

**Sprint:** Sprint 3 (`D2-14`, Stretch)
**Feature ID:** `F-12`
**Priority:** `P1` Stretch
**Primary Actor:** System / All Roles
**Linked Requirements:** `NFR-04`, `NFR-05`, `NFR-06`, `NFR-07`, `NFR-08`
**Planned Acceptance Criteria:** `AC-47`–`AC-48`

---

## 1. Scope & Engineering Targets
1. **Latency SLA Verification (`NFR-05`):**
   - Measure critical API paths (`GET /api/products`, `POST /api/orders` with up to 10 lines, `POST /api/operator/orders/:id/prepare|ready|complete`, `GET /api/operator/analytics`) against PostgreSQL 16 and verify p95 / execution latency stays `< 1000ms` under test assertions and smoke benchmark logs.
2. **Responsive Viewport Audit (`NFR-06`):**
   - Verify no horizontal overflow and intact Bootstrap table/card wrapping across `375px` (mobile), `768px` (tablet), and `1920px` (desktop) viewports for Catalog, Checkout, OrderDetail, OperatorOrders, OperatorCatalog, and OperatorAnalytics.
3. **Final Regression & Migration Safety Check (`NFR-07`, `NFR-08`):**
   - Confirm uniform safe error envelopes across all Sprint 1–3 endpoints and verify zero unapproved breaking schema drops (`server/prisma/migrations/`).

---

## 2. Numbered Acceptance Criteria
- **AC-47 (`NFR-05`, `NFR-07`):** Automated latency check demonstrates catalog, 10-line order creation, fulfillment transition, and analytics responses complete well under `1000ms` with clean `400/401/403/404/409` envelopes.
- **AC-48 (`NFR-06`):** UI responsive checks confirm zero layout breakage across `375px`, `768px`, and `1920px` viewport widths (or clean documentation in `D2-16` Remaining Work if deferred).

# Software Test Specification (STS) — Sprint 1 Baseline

**Project:** UniMerch Campus Store (Theme 4: E-Commerce or Ordering System)  
**Course:** CPE 334 — Introduction to Software Engineering in the Age of AI Agents  
**Authors:** Student Ba (Author, Issue #5) & Student Cl (Reviewer)  
**Scope:** Complete Sprint 1 Test Plan (TEST-01 to TEST-26)  
**Status:** Approved Engineering Contract Baseline  

---

## 1. Test Strategy & Traceability Overview

The Sprint 1 Software Test Specification maps **every single Acceptance Criterion (`AC-01` through `AC-20`)** to concrete, automated, reproducible tests across the test pyramid:
- **Unit Tests:** Isolated business logic and input boundary calculations (pricing, quantity bounds, duplicate checks).
- **API / Integration Tests:** Supertest HTTP endpoint execution against real PostgreSQL instance, validating status codes, cookies, JSON schemas, rollbacks, and RBAC guards.
- **UI / Component Tests:** Vitest + React Testing Library verifying role-based navigation, empty states, and error handling.
- **E2E Tests:** Playwright browser automation simulating complete customer and operator domain journeys.
- **Persistence & Idempotence Tests:** Dedicated script and tests proving database survival across server restarts and deterministic seed execution.

---

## 2. STS Master Test Matrix

| TEST ID | Linked AC | Level | Precondition / Input Data | Action Executed | Expected Result & Assertions | Planned File Path |
|---|---|---|---|---|---|---|
| **TEST-01** | AC-01 | API | Seeded customer account exists in DB | `POST /api/auth/login` with valid email & password | HTTP 200, `Set-Cookie` header contains `sid` (`HttpOnly`), response body returns `{ id, email, role: 'CUSTOMER' }` without password hash | `server/tests/sprint-1/auth.api.test.ts` |
| **TEST-02** | AC-02 | API | Non-existent email or wrong password | `POST /api/auth/login` with invalid credentials | HTTP 401 Unauthorized, generic error `{ "error": "Invalid email or password" }`, no cookie set | `server/tests/sprint-1/auth.api.test.ts` |
| **TEST-03** | AC-03 | API | No session cookie or expired session | `GET /api/auth/me` and `GET /api/orders` | HTTP 401 Unauthorized, empty/safe error body, no protected data exposed | `server/tests/sprint-1/auth.api.test.ts` |
| **TEST-04** | AC-04 | API | Active authenticated session | `POST /api/auth/logout` followed by `GET /api/auth/me` | Logout returns HTTP 200; subsequent `/me` returns HTTP 401; session record deleted in DB | `server/tests/sprint-1/auth.api.test.ts` |
| **TEST-05** | AC-05 | API | Seeded catalog with active and inactive items | `GET /api/products` | HTTP 200, returns active items with integer `priceMinor` and stock availability badge; inactive items are omitted | `server/tests/sprint-1/catalog.api.test.ts` |
| **TEST-06** | AC-05 | UI | Seeded products returned by API mock | Render `<Catalog />` component | Displays active product cards, formatted THB prices, "In Stock" badge for stock > 0, and disabled "Unavailable" button for stock = 0 | `client/tests/sprint-1/Catalog.test.tsx` |
| **TEST-07** | AC-06 | API | Authenticated customer, valid items with stock | `POST /api/orders` with `[{ productId, quantity: 2 }]` | HTTP 201 Created, status `PLACED`, total equals server calculation, DB stock decremented by 2, `unitPriceAtOrder` snapshotted | `server/tests/sprint-1/orders-create.api.test.ts` |
| **TEST-08** | AC-07 | API | Authenticated customer, payload contains forged `price: 1` or `total: 100` | `POST /api/orders` with tampered price data | HTTP 201 Created, order total matches authoritative DB price calculation, forged client values completely ignored | `server/tests/sprint-1/orders-create.api.test.ts` |
| **TEST-09** | AC-08 | Unit | Pure pricing/validation domain service | Calculate order with `qty = 0`, `-1`, `1.5`, `11`, or duplicate item IDs | Validation throws domain validation exception for each boundary violation | `server/tests/sprint-1/orders-pricing.unit.test.ts` |
| **TEST-10** | AC-08 | API | Authenticated customer, empty `items: []` or `quantity: 0` | `POST /api/orders` with invalid quantity | HTTP 400 Bad Request with field validation errors; zero orders or items created in database | `server/tests/sprint-1/orders-create.api.test.ts` |
| **TEST-11** | AC-09 | API | Authenticated customer, requested item has `stock = 1`, requested `qty = 2` | `POST /api/orders` exceeding stock | HTTP 400 Bad Request, error indicates stockout; atomic transaction rolls back; stock remains exactly 1 | `server/tests/sprint-1/orders-create.api.test.ts` |
| **TEST-12** | AC-10 | API | Existing order placed with hoodie at ฿750; update product catalog price to ฿900 in DB | `GET /api/orders/:id` for existing order | HTTP 200, `unitPriceAtOrder` remains ฿750; historical order total unaffected by catalog price change | `server/tests/sprint-1/orders-create.api.test.ts` |
| **TEST-13** | AC-11 | API | Customer A has 2 orders; Customer B has 1 order | `GET /api/orders` as Customer A | HTTP 200, returns exactly Customer A's 2 orders sorted newest first; Customer B's order is absent | `server/tests/sprint-1/orders-access.api.test.ts` |
| **TEST-14** | AC-11 | UI | Customer orders returned by mock API | Render `<MyOrders />` component | Displays list of orders with IDs, date, `PLACED` badge, total amount, and link to details | `client/tests/sprint-1/MyOrders.test.tsx` |
| **TEST-15** | AC-12 | API | Order B belongs to Customer B; Customer A is authenticated | `GET /api/orders/:idB` as Customer A | HTTP 404 Not Found with generic error payload; no order metadata or existence confirmation leaked | `server/tests/sprint-1/orders-access.api.test.ts` |
| **TEST-16** | AC-13 | API | Authenticated user with role `CUSTOMER` | `GET /api/operator/orders` and `PATCH /api/operator/orders/:id/accept` | HTTP 403 Forbidden with `{ "error": "Operator access required" }` | `server/tests/sprint-1/operator-orders.api.test.ts` |
| **TEST-17** | AC-14 | API | 3 orders placed in DB at different timestamps | `GET /api/operator/orders` as Operator | HTTP 200, returns incoming `PLACED` orders ordered chronologically (oldest first) | `server/tests/sprint-1/operator-orders.api.test.ts` |
| **TEST-18** | AC-14 | UI | Incoming orders mock data | Render `<OperatorOrders />` component | Displays table with incoming orders, customer emails, order lines, and enabled "Accept" button | `client/tests/sprint-1/OperatorOrders.test.tsx` |
| **TEST-19** | AC-15 | API | Order in status `PLACED`, authenticated operator | `PATCH /api/operator/orders/:id/accept` | HTTP 200, status updated to `ACCEPTED`, `acceptedAt` timestamp set, `acceptedByOperatorId` matches session operator ID | `server/tests/sprint-1/operator-orders.api.test.ts` |
| **TEST-20** | AC-16 | API | Order already in status `ACCEPTED` | `PATCH /api/operator/orders/:id/accept` second time | HTTP 409 Conflict with `{ "error": "Order cannot be accepted from current status" }`; state unchanged | `server/tests/sprint-1/operator-orders.api.test.ts` |
| **TEST-21** | AC-17 | Persistence | Orders and users present; seed script executed twice consecutively | Execute `npm run seed && npm run seed` | Both seed runs exit code 0; record counts identical; zero duplicate key constraint violations | `server/tests/sprint-1/persistence.api.test.ts` |
| **TEST-22** | AC-18 | UI | Render login screen with mock auth context | Submit login form with Customer vs Operator credentials | Customer login redirects to `/catalog` with Customer shell; Operator login redirects to `/operator/orders` with Operator shell | `client/tests/sprint-1/Login.test.tsx` |
| **TEST-23** | AC-18 | UI | Authenticated user clicks Logout | Click logout button | Calls logout API, clears auth context, redirects to `/login` | `client/tests/sprint-1/Login.test.tsx` |
| **TEST-24** | AC-19 | E2E | Browser instance, seeded test database | Complete Customer journey: Login $\rightarrow$ browse catalog $\rightarrow$ add to cart $\rightarrow$ submit order $\rightarrow$ verify order in My Orders | Order created in DB, visible on customer screen, stock decremented in catalog | `server/tests/sprint-1/e2e-workflow.api.test.ts` & `client/tests/sprint-1/WorkflowE2E.test.tsx` |
| **TEST-25** | AC-19 | E2E | Order placed from TEST-24 | Operator journey: Login $\rightarrow$ view incoming queue $\rightarrow$ click accept $\rightarrow$ confirm status is `ACCEPTED` | Order accepted in DB, disappears from `PLACED` queue; Customer reloads and sees `ACCEPTED` status | `server/tests/sprint-1/e2e-workflow.api.test.ts` & `client/tests/sprint-1/WorkflowE2E.test.tsx` |
| **TEST-26** | AC-20 | E2E | Customer browser session | Customer attempts operator queue/accept routes; out-of-stock order submission; cross-customer order lookup | UI redirects / hides operator controls; backend returns 401/403/400/404 with atomic rollback and zero leak | `server/tests/sprint-1/e2e-workflow.api.test.ts` & `client/tests/sprint-1/WorkflowE2E.test.tsx` |

---

## 3. Permission Matrix Verification Table (System SDS Alignment)

The following verification matrix directly mirrors the **Role and Permission Matrix** in `docs/system-sds.md` (Section 5) and maps every Sprint 1 endpoint and security boundary to its automated regression test:

| Protected Operation | Endpoint | Anonymous | Customer | Operator | Scope / Ownership Constraint | Automated Test Coverage | Status |
|---|---|:---:|:---:|:---:|---|---|:---:|
| **Login** | `POST /api/auth/login` | Allowed | Allowed | Allowed | Authenticates valid credentials, sets `HttpOnly` session cookie; rejects invalid or inactive credentials with generic 401 | `server/tests/sprint-1/auth.api.test.ts` (TEST-01, TEST-02), `authorization.api.test.ts` | ✅ PASS |
| **Logout** | `POST /api/auth/logout` | 401 | Allowed | Allowed | Invalidates acting session in database and clears `sid` cookie | `server/tests/sprint-1/auth.api.test.ts` (TEST-04), `authorization.api.test.ts` | ✅ PASS |
| **Get Current User** | `GET /api/auth/me` | 401 | Allowed | Allowed | Reads acting user profile without password hash; rejects missing, forged, expired or deactivated session | `server/tests/sprint-1/auth.api.test.ts` (TEST-03), `authorization.api.test.ts` | ✅ PASS |
| **Browse Catalog** | `GET /api/products` | Allowed | Allowed | Allowed | Public access; strictly returns active items (`isActive = true`) with integer `priceMinor` | `server/tests/sprint-1/catalog.api.test.ts` (TEST-05) | ✅ PASS |
| **Place Order** | `POST /api/orders` | 401 | **Allowed** | 403 | Bound to acting `session.userId`; server authoritative pricing; atomic stock decrement; Operator receives 403 | `server/tests/sprint-1/orders-create.api.test.ts` (TEST-07..TEST-12), `authorization.api.test.ts` | ✅ PASS |
| **List My Orders** | `GET /api/orders` | 401 | **Allowed** | 403 | Strict filter: `customerId == userId`, sorted newest first; Operator receives 403 | `server/tests/sprint-1/orders-access.api.test.ts` (TEST-13), `authorization.api.test.ts` | ✅ PASS |
| **View Order Detail** | `GET /api/orders/:id` | 401 | **Conditional** | **Allowed** | Customer: own order only (else 404 Not Found without leak); Operator: any store order | `server/tests/sprint-1/orders-access.api.test.ts` (TEST-15), `authorization.api.test.ts` | ✅ PASS |
| **List Incoming Orders** | `GET /api/operator/orders` | 401 | 403 | **Allowed** | Operator only; chronological `PLACED` queue; Customer receives 403 | `server/tests/sprint-1/operator-orders.api.test.ts` (TEST-16, TEST-17), `authorization.api.test.ts` | ✅ PASS |
| **Accept Order** | `PATCH /api/operator/orders/:id/accept` | 401 | 403 | **Allowed** | Operator only; transitions `PLACED -> ACCEPTED`; Customer receives 403; non-PLACED receives 409 Conflict | `server/tests/sprint-1/operator-orders.api.test.ts` (TEST-16, TEST-19, TEST-20), `authorization.api.test.ts` | ✅ PASS |


# Software Test Specification (STS) — Sprint 2

**Project:** UniMerch Campus Store (Theme 4: E-Commerce or Ordering System)  
**Course:** CPE 334 — Introduction to Software Engineering in the Age of AI Agents  
**Issue:** `D2-04` (`#104`) · **Author:** Ba (`@ShrekIsLife1`) · **Reviewer:** Cl (`@ClemDelGh`)  
**Scope:** Complete Sprint 2 Test Plan (`TEST-27` to `TEST-51`, covering `AC-19`–`AC-38` + migration, state machine, RBAC & E2E)  
**Status:** Approved Engineering Contract Baseline

---

## 1. Test Strategy & Runner Stack (`CR-06`)

This specification continues numbering sequentially from Sprint 1 (`TEST-01`–`TEST-26` in `docs/sprints/sprint-1/sts.md`) and aligns with the repository's actual verification stack (`CR-06`):
- **Domain Unit Tests (`server/tests/sprint-2/*.unit.test.ts`):** Pure TypeScript state-machine guards (`7 × 7` transitions, actor authorization, `PAID` completion precondition) and `parsePositiveIntId` boundaries.
- **API / Integration Tests (`server/tests/sprint-2/*.api.test.ts`):** Vitest + Supertest against real PostgreSQL 16 (`prisma.$transaction`), validating HTTP codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`), stock restoration, backfill integrity (`NFR-08`), and concurrent `Promise.all` race safety.
- **UI / Component Tests (`client/tests/sprint-2/*.test.tsx`):** Vitest + React Testing Library verifying Operator Catalog CRUD, Cancel/Reject dialogs, single valid next-action fulfillment controls, Payment Simulate Success/Fail + Counter Receipt, and role isolation.
- **Integrated E2E Journeys (`server/tests/sprint-2/e2e-sprint2.api.test.ts`, `client/tests/sprint-2/Sprint2WorkflowE2E.test.tsx`):** Cross-feature workflows bridging Sprint 1 (`F-01`–`F-05`) and Sprint 2 (`F-06`–`F-09`).

---

## 2. STS Master Test Matrix (`TEST-27` – `TEST-51`)

| TEST ID | Linked AC / Req | Level | Precondition / Input Data | Action Executed | Expected Result & Assertions | Planned File Path |
|---|---|---|---|---|---|---|
| **TEST-27** | `NFR-08`, `D2-05` | Migration / API | Pre-existing Sprint 1 `PLACED` & `ACCEPTED` orders in DB; additive SQL migration inspected | Run `npx prisma migrate deploy` + `grep` SQL check + query existing orders & `OrderStatusHistory` | Zero `DROP TABLE`/`DROP COLUMN` in migration SQL; Sprint 1 orders default to `paymentStatus = UNPAID` with backfilled `OrderStatusHistory` rows (`PLACED`, and `ACCEPTED` where `acceptedAt != null`) | `server/tests/sprint-2/migration-backfill.api.test.ts` |
| **TEST-28** | `BR-06`, `BR-12`, `D2-05` | Unit | Pure Sprint 2 state-machine transition helper & `parsePositiveIntId` | Evaluate all `7 × 7` `(fromStatus, toStatus)` pairs across `CUSTOMER`, `OPERATOR`, and `paymentStatus` states (`UNPAID`/`PAID`/`FAILED`) | Permits only valid transitions (`PLACED->ACCEPTED/REJECTED/CANCELLED`, `ACCEPTED->PREPARING/REJECTED`, `PREPARING->READY`, `READY->COMPLETED` iff `PAID`); rejects all other combinations (`409`/`403`) | `server/tests/sprint-2/order-state-machine.unit.test.ts` |
| **TEST-29** | `AC-19` (`F-06`) | API | Authenticated `OPERATOR`, unique product payload `{ name, description, priceMinor: 45000, stockQuantity: 15, isActive: true }` | `POST /api/operator/products` then `GET /api/operator/products` and `GET /api/products` | `201 Created` on create with `updatedByOperatorId` & `updatedAt`; product present in both operator & customer catalogs | `server/tests/sprint-2/operator-products.api.test.ts` |
| **TEST-30** | `AC-20` (`F-06`, `NFR-07`) | API | Authenticated `OPERATOR`; invalid inputs (empty/101-char `name`, `priceMinor = 0` or `12.5` or `10000001`, `stockQuantity = -1` or `100001`, non-int `:id = abc/1.5`, duplicate `lower(name)`, missing `:id`) | `POST /api/operator/products` & `PATCH /api/operator/products/:id` | Validation/bad-ID cases return `400` with uniform `{ error }`; missing `:id` returns `404`; case-insensitive duplicate name returns `409`; DB untouched | `server/tests/sprint-2/operator-products.api.test.ts` |
| **TEST-31** | `AC-21` (`F-06`, `BR-04`) | API | Existing order placed at `unitPriceAtOrder = 59000`; authenticated `OPERATOR` updates product price to `69000` and stock to `40` | `PATCH /api/operator/products/:id`, then `GET /api/products` & `GET /api/orders/:id` | Product shows updated price `69000` & stock `40`; historical order `unitPriceAtOrder` & `totalMinor` remain `59000` unchanged | `server/tests/sprint-2/operator-products.api.test.ts` |
| **TEST-32** | `AC-22` (`F-06`, `BR-09`) | API | Authenticated `OPERATOR` toggles product `isActive: false`; existing orders reference it | `PATCH /api/operator/products/:id` (`{ isActive: false }`), `GET /api/products`, `GET /api/operator/products`, `POST /api/orders` | Inactive product disappears from `GET /api/products`, stays in `GET /api/operator/products`, blocks new customer orders (`400`), leaves historical orders readable | `server/tests/sprint-2/operator-products.api.test.ts` |
| **TEST-33** | `AC-23` (`F-06`, `NFR-01`) | API | Unauthenticated caller & authenticated `CUSTOMER` | Call `GET/POST /api/operator/products` and `PATCH /api/operator/products/1` | Unauthenticated → `401`; `CUSTOMER` → `403 { error: "Operator access required" }` | `server/tests/sprint-2/operator-products.api.test.ts` |
| **TEST-34** | `AC-24` (`F-06`) | UI | Mocked operator catalog API returning active + inactive items & validation error on invalid submit | Render `<OperatorCatalog />`, fill Create/Edit form, toggle Active/Inactive, submit invalid price | Table displays both active and Inactive-badged items; form triggers `POST`/`PATCH`, toggles `isActive`, and renders server field errors | `client/tests/sprint-2/OperatorCatalog.test.tsx` |
| **TEST-35** | `AC-25` (`F-07`, `BR-10`, `BR-11`) | API | Product stock initially `10`; customer ordered `qty = 3` (`stock = 7`); order in `PLACED` or `ACCEPTED` | Operator calls `POST /api/operator/orders/:id/reject` with `{ reason: "Damaged batch" }` | `200 OK`; `status = REJECTED`, `rejectionReason`, `rejectedAt`, `rejectedByOperatorId` persisted; `stockQuantity` restored to `10`; `OrderStatusHistory` row appended | `server/tests/sprint-2/orders-reject-cancel.api.test.ts` |
| **TEST-36** | `AC-26` (`F-07`, `BR-10`, `BR-11`) | API | Customer order in `PLACED` (`paymentStatus = UNPAID`, `qty = 2`); product deactivated (`isActive = false`) after order | Owning customer calls `POST /api/orders/:id/cancel` | `200 OK`; `status = CANCELLED`, `cancelledAt` persisted; product stock incremented atomically by `2` even while `isActive = false`; `OrderStatusHistory` appended | `server/tests/sprint-2/orders-reject-cancel.api.test.ts` |
| **TEST-37** | `AC-27` (`F-07`, `BR-10`, `BR-11`) | API | Invalid reject reasons (`""`, `"   "`, 201 chars); order in `PREPARING`/`REJECTED`/`CANCELLED` or `PAID`; concurrent `accept` + `cancel` (`Promise.all`) | Call `/reject` or `/cancel` with boundary inputs & run concurrent race `Promise.all([accept, cancel])` | Blank/>200 reason & non-int `:id` → `400`; invalid/terminal state or `PAID` cancel → `409`; concurrent `accept` vs `cancel` yields one `200` + one `409` with exact consistent stock | `server/tests/sprint-2/orders-reject-cancel.api.test.ts` |
| **TEST-38** | `AC-28` (`F-07`, `NFR-01`, `BR-05`) | API | Order belongs to Customer A | Customer B calls `POST /api/orders/:idA/cancel`; Customer A calls `/reject`; Operator calls `/cancel`; unauth caller | Customer B cancel → `404`; Customer A reject → `403`; Operator cancel → `403`; Unauth → `401` | `server/tests/sprint-2/orders-reject-cancel.api.test.ts` |
| **TEST-39** | `AC-29` (`F-07`) | UI | Orders in `PLACED`, `ACCEPTED`, `REJECTED` (with reason), `CANCELLED` | Render `<OrderDetail />` & `<OperatorOrders />` | Cancel button (+ confirm dialog) visible **only** when `PLACED`; Reject button opens required-reason modal on `PLACED`/`ACCEPTED`; Customer sees `REJECTED`/`CANCELLED` badge + `rejectionReason` | `client/tests/sprint-2/OrderDetail.test.tsx` & `OperatorOrders.test.tsx` |
| **TEST-40** | `AC-30` (`F-08`, `BR-12`) | API | `ACCEPTED` & `PAID` order; authenticated `OPERATOR` | Call `prepare`, `ready`, `complete` in sequence, then `GET /api/orders/:id` | Each step returns `200` updating status (`PREPARING -> READY -> COMPLETED`); `statusHistory` lists chronological rows with timestamps & actor IDs | `server/tests/sprint-2/orders-fulfillment.api.test.ts` |
| **TEST-41** | `AC-31` (`F-08`, `BR-12`) | API | Orders in `PLACED`, `ACCEPTED`, `READY`, `COMPLETED`, `CANCELLED`, `REJECTED` | Attempt skipped (`ACCEPTED -> ready`), backward (`READY -> prepare`), terminal transitions, and non-int `:id` | All skipped/backward/terminal transitions return `409 Conflict` with DB untouched; non-int `:id` returns `400` | `server/tests/sprint-2/orders-fulfillment.api.test.ts` |
| **TEST-42** | `AC-32` (`F-08`, `FR-10`, `FR-11`) | API | Order in `READY` status with `paymentStatus = UNPAID` or `FAILED` | Operator calls `POST /api/operator/orders/:id/complete` | `409 Conflict` with `{ "error": "Order must be PAID before completion" }`; order stays `READY` | `server/tests/sprint-2/orders-fulfillment.api.test.ts` |
| **TEST-43** | `AC-33` (`F-08`, `NFR-01`) | API + UI | Customer owns order with `statusHistory`; Operator queue has `PLACED`, `ACCEPTED`, `PREPARING`, `READY` orders | Customer loads `<OrderDetail />` & tries `POST /prepare`; Operator loads `<OperatorOrders />` | Customer sees read-only `statusHistory` timeline (`404` on other customer, `403` on fulfillment POSTs); Operator queue shows `paymentStatus` badge + **only** valid next-action button per row | `server/tests/sprint-2/orders-fulfillment.api.test.ts`, `client/tests/sprint-2/OperatorOrders.test.tsx`, `OrderDetail.test.tsx` |
| **TEST-44** | `AC-34` (`F-09`, `FR-11`, `BR-13`) | API | Owning customer, order in `ACCEPTED` (also `PREPARING`/`READY`) with `paymentStatus = UNPAID` | `POST /api/orders/:id/pay` with `{ "outcome": "SUCCESS" }` | `200 OK`; `paymentStatus = PAID`, `paidAt` set, `paymentReference` matches `^SIM-\d+-`, authoritative `totalMinor` preserved | `server/tests/sprint-2/orders-payment.api.test.ts` |
| **TEST-45** | `AC-35` (`F-09`, `BR-13`) | API | Orders in `PLACED`, `CANCELLED`, `REJECTED`, `COMPLETED`, or `PAID`; concurrent `Promise.all([pay, pay])`; forged `amount: 1` / `status: "PAID"` | Call `POST /api/orders/:id/pay` on ineligible states, tampered payload, & concurrent double-submit | Ineligible states return `409` unchanged; tampered fields ignored; concurrent double-submit returns one `200` and one `409` | `server/tests/sprint-2/orders-payment.api.test.ts` |
| **TEST-46** | `AC-36` (`F-09`, `NFR-01`, `BR-05`) | API | Order owned by Customer A | Customer B, `OPERATOR`, unauth caller call `/pay`; Customer A sends non-int `:id` or `{ outcome: "BOGUS" }` | Customer B → `404`; Operator → `403`; Unauth → `401`; non-int `:id` or invalid `outcome` → `400` | `server/tests/sprint-2/orders-payment.api.test.ts` |
| **TEST-47** | `AC-37` (`F-09`, `FR-11`, `BR-13`) | API | Owning customer, `ACCEPTED` order (`UNPAID`) | `POST /pay` with `{ outcome: "FAIL" }` followed by retry `{ outcome: "SUCCESS" }` | First call returns `200` with `paymentStatus = FAILED` & `order.status = ACCEPTED`; retry returns `200` with `paymentStatus = PAID`, `paidAt`, and `paymentReference` | `server/tests/sprint-2/orders-payment.api.test.ts` |
| **TEST-48** | `AC-38` (`F-09`) | UI | Orders in `PLACED`/`UNPAID`, `ACCEPTED`/`UNPAID`, `ACCEPTED`/`FAILED`, `READY`/`PAID` | Render `<OrderDetail />`, submit simulated payment (Fail then Success), inspect busy state & receipt | Pay control ("Pay (Simulated Counter Payment)") shown only when eligible (`ACCEPTED|PREPARING|READY` & `UNPAID|FAILED`), disabled during submit; `PAID` renders Digital Counter Receipt (`id`, `paymentReference`, `paidAt`, total, items) | `client/tests/sprint-2/OrderDetail.test.tsx` |
| **TEST-49** | `NFR-01`, `NFR-07`, `BR-08` | Security / API | Full Sprint 2 permission matrix across anonymous, `CUSTOMER` A, `CUSTOMER` B, and `OPERATOR` | Probe all 9 new/updated Sprint 2 endpoints with invalid/unauthorized actors & malformed IDs | 100% match to `docs/system-sds.md` §5 (`401` unauth, `403` wrong role, `404` other customer, `400` malformed `:id`, zero stack trace leaks) | `server/tests/sprint-2/authorization-s2.api.test.ts` |
| **TEST-50** | `F-06`–`F-09` E2E | API E2E | Fresh seeded PostgreSQL DB | Execute 3 full API journeys: (1) catalog CRUD → place → accept → pay fail/retry → prepare/ready/complete; (2) place → cancel w/ stock restore; (3) place → accept → reject w/ reason & stock restore | All state transitions, balances, stock quantities, and audit `OrderStatusHistory` records match authoritative DB invariants | `server/tests/sprint-2/e2e-sprint2.api.test.ts` |
| **TEST-51** | `F-06`–`F-09` E2E | UI E2E | Mocked end-to-end API client state in `<App />` | Execute operator catalog creation + customer cancel + operator fulfillment & customer payment receipt flow in UI | Role-scoped navigation renders `/operator/catalog` & `/operator/orders`; customer receipt and status timeline update accurately | `client/tests/sprint-2/Sprint2WorkflowE2E.test.tsx` |

---

## 3. Sprint 2 Permission Matrix Verification Alignment

Every endpoint implemented in `D2-06`–`D2-09` must pass `TEST-49` (`server/tests/sprint-2/authorization-s2.api.test.ts`) verifying the extended Role and Permission Matrix in `docs/system-sds.md` (Section 5) before `D2-10` and `D2-11` release sign-off.

# Software Test Specification (STS) — Sprint 3

**Project:** UniMerch Campus Store (Theme 4: E-Commerce or Ordering System)  
**Issue:** `D2-12` (`#112`) · **Author:** Ba (`@ShrekIsLife1`) · **Reviewer:** Cl (`@ClemDelGh`)  
**Scope:** Sprint 3 Verification Plan (`TEST-52`–`TEST-62`, covering `AC-39`–`AC-48` for `F-10`–`F-12`)  
**Stack:** Vitest + Supertest (`server/tests/sprint-3/`), Vitest + React Testing Library (`client/tests/sprint-3/`) (`CR-06`)

---

## STS Master Test Matrix (`TEST-52` – `TEST-62`)

| TEST ID | Linked AC / Req | Feature | Priority | Precondition & Action | Expected Result | Planned File Path |
|---|---|---|---|---|---|---|
| **TEST-52** | `AC-39` (`FR-12`, `BR-14`) | `F-10` | **P0** | Seeded + mixed orders (`PLACED`, `COMPLETED`/`PAID`, `CANCELLED`, `REJECTED`); `OPERATOR` calls `GET /api/operator/analytics` | `200 OK`; `netRevenueMinor` excludes `CANCELLED` & `REJECTED`, `statusBreakdown` & `paymentBreakdown` match DB counts | `server/tests/sprint-3/operator-analytics.api.test.ts` |
| **TEST-53** | `AC-40` (`BR-14`) | `F-10` | **P0** | Orders containing multiple quantities across products; `OPERATOR` calls `/api/operator/analytics` | `topProducts` sorted descending by `unitsSold` (excluding `CANCELLED`/`REJECTED`); `dailySummary` sums per day accurately | `server/tests/sprint-3/operator-analytics.api.test.ts` |
| **TEST-54** | `AC-41` (`FR-12`, `NFR-07`) | `F-10` | **P0** | Call `/analytics` with valid `?from=&to=`, empty date window, invalid date (`?from=bad`), and `from > to` | Valid/empty windows return `200` with accurate/zeroed metrics; invalid date or `from > to` returns `400` `{ error }` | `server/tests/sprint-3/operator-analytics.api.test.ts` |
| **TEST-55** | `AC-42` (`BR-08`, `NFR-01`) | `F-10` | **P0** | Anonymous, `CUSTOMER`, and `OPERATOR` call `GET /api/operator/analytics`; render `<App />` as `CUSTOMER` & `OPERATOR` | Anon → `401`, `CUSTOMER` → `403`, `OPERATOR` → `200`; `Sales Analytics` nav link visible only for `OPERATOR` | `server/tests/sprint-3/operator-analytics.api.test.ts`, `client/tests/sprint-3/OperatorAnalytics.test.tsx` |
| **TEST-56** | `AC-43` (`FR-12`) | `F-10` | **P0** | Mocked analytics responses (populated, empty, error) in `<OperatorAnalytics />` + full flow in `<App />` | Renders `฿` KPI cards via `formatTHB`, status badges, top products, date filters, loading/empty/error states | `client/tests/sprint-3/OperatorAnalytics.test.tsx`, `client/tests/sprint-3/Sprint3AnalyticsE2E.test.tsx` |
| **TEST-57** | `AC-44` (`FR-13`) | `F-11` | **P1 Stretch** | Active + inactive products; call `GET /api/products?q=hoodie` and `GET /api/products?q=` + >100 char query | Case-insensitive match returns active items only; bare `/api/products` preserved; >100 chars returns `400` | `server/tests/sprint-3/search-filter.api.test.ts` |
| **TEST-58** | `AC-45` (`FR-13`, `BR-05`) | `F-11` | **P1 Stretch** | Orders across customers & statuses; query `GET /api/operator/orders?status=READY&email=customer1` & `/api/orders?status=PLACED` | Scoped results returned; customer cannot query other customers (`BR-05`); invalid enum status → `400` | `server/tests/sprint-3/search-filter.api.test.ts` |
| **TEST-59** | `AC-46` (`FR-13`) | `F-11` | **P1 Stretch** | Type search query in `<Catalog />` & status filter in `<OperatorOrders />` | Filtered results & empty-match message render dynamically | `client/tests/sprint-3/SearchFilter.test.tsx` |
| **TEST-60** | `AC-47` (`NFR-05`) | `F-12` | **P1 Stretch** | Measure elapsed time across catalog, 10-line order placement, fulfillment, and `/api/operator/analytics` | All measured endpoints respond `< 1000ms` under test run (`NFR-05`) | `server/tests/sprint-3/performance-sla.api.test.ts` |
| **TEST-61** | `AC-48` (`NFR-06`) | `F-12` | **P1 Stretch** | Render key customer & operator views at simulated `375px`, `768px`, and `1920px` widths | Responsive utility wrappers (`table-responsive`, Bootstrap grid) present without blocking errors | `client/tests/sprint-3/ResponsiveLayout.test.tsx` |
| **TEST-62** | `F-10`–`F-12` E2E | `F-10` | **P0** | Fresh DB API journey: create/place/pay/complete + cancel + reject → inspect `/api/operator/analytics` | `netRevenueMinor`, `completedOrders`, `cancelledOrRejectedOrders`, and `topProducts` reflect exact DB state | `server/tests/sprint-3/e2e-sprint3.api.test.ts` |

# Final Traceability Matrix

Generated automatically from Vitest JSON results at commit `f972ec8`.

| Requirement and feature | AC or target | Actual verification (TEST-ID, file/name or measurement) | Final result and version |
|---|---|---|---|
| **FR-01** (F-01): User Authentication (`POST /api/auth/login`) | AC-01, AC-02, AC-18 | `auth.api.test.ts` (12/12 passed); `Login.test.tsx` (6/6 passed); `authorization-all.api.test.ts` (36/36 passed) | **PASS** (`f972ec8`) |
| **FR-02** (F-01): Session Invalidation / Logout (`POST /api/auth/logout`) | AC-03, AC-04 | `auth.api.test.ts` (12/12 passed); `authorization.api.test.ts` (18/18 passed); `authorization-all.api.test.ts` (36/36 passed) | **PASS** (`f972ec8`) |
| **FR-03** (F-02): Active Catalog Browsing (`GET /api/products`) | AC-05, AC-18 | `catalog.api.test.ts` (6/6 passed); `Catalog.test.tsx` (3/3 passed) | **PASS** (`f972ec8`) |
| **FR-04** (F-03): Multi-Line Order Placement & Atomic Decrement (`POST /api/orders`) | AC-06, AC-07, AC-08, AC-09, AC-10 | `orders-create.api.test.ts` (10/10 passed); `orders-pricing.unit.test.ts` (9/9 passed); `Sprint2WorkflowE2E.test.tsx` (2/2 passed) | **PASS** (`f972ec8`) |
| **FR-05** (F-04): Customer Order History & Detail View (`GET /api/orders`, `/:id`) | AC-11, AC-12 | `orders-access.api.test.ts` (5/5 passed); `order-id-validation.api.test.ts` (2/2 passed); `MyOrders.test.tsx` (5/5 passed); `authorization-all.api.test.ts` (36/36 passed) | **PASS** (`f972ec8`) |
| **FR-06** (F-05): Operator Incoming Order Queue (`GET /api/operator/orders`) | AC-13, AC-14 | `operator-orders.api.test.ts` (9/9 passed); `OperatorOrders.test.tsx` (6/6 passed) | **PASS** (`f972ec8`) |
| **FR-07** (F-05): Operator Order Acceptance (`PATCH /api/operator/orders/:id/accept`) | AC-15, AC-16, AC-17 | `operator-orders.api.test.ts` (9/9 passed); `order-id-validation.api.test.ts` (2/2 passed); `e2e-workflow.api.test.ts` (3/3 passed) | **PASS** (`f972ec8`) |
| **FR-08** (F-06): Operator Catalog Management (create, edit, restock, toggle active) | AC-19, AC-20, AC-21, AC-22, AC-23, AC-24 | `operator-products.api.test.ts` (8/8 passed); `OperatorCatalog.test.tsx` (3/3 passed) | **PASS** (`f972ec8`) |
| **FR-09** (F-07): Customer Order Cancellation & Operator Rejection w/ Stock Restore | AC-25, AC-26, AC-27, AC-28, AC-29 | `orders-reject-cancel.api.test.ts` (4/4 passed); `OrderDetail.test.tsx` (4/4 passed); `OperatorOrders.test.tsx` (2/2 passed) | **PASS** (`f972ec8`) |
| **FR-10** (F-08): Extended Fulfillment Transitions (`ACCEPTED -> PREPARING -> READY -> COMPLETED`) | AC-30, AC-31, AC-32, AC-33 | `orders-fulfillment.api.test.ts` (4/4 passed); `OrderDetail.test.tsx` (4/4 passed); `OperatorOrders.test.tsx` (2/2 passed) | **PASS** (`f972ec8`) |
| **FR-11** (F-09): Simulated Payment (`UNPAID -> PAID / FAILED`, retry) & Counter Receipt | AC-32, AC-34, AC-35, AC-36, AC-37, AC-38 | `orders-payment.api.test.ts` (4/4 passed); `OrderDetail.test.tsx` (4/4 passed) | **PASS** (`f972ec8`) |
| **FR-12** (F-10): Operator Sales & Order Metrics Dashboard (**P0 Required**) | Mapped (`D2-13`) | `operator-analytics.api.test.ts` (3/3 passed); `e2e-sprint3.api.test.ts` (1/1 passed); `OperatorAnalytics.test.tsx` (2/2 passed) | **PASS** (`f972ec8`) |
| **FR-13** (F-11): Order & Catalog Search / Filtering (**P1 Stretch**) | Mapped (`D2-14`) | `search-filter.api.test.ts` (2/2 passed); `ResponsiveLayout.test.tsx` (3/3 passed); `SearchFilter.test.tsx` (2/2 passed) | **PASS** (`f972ec8`) |
| **BR-01** (F-02, F-03, F-05, F-09): Authoritative Server-Side Pricing & Minor-Unit Satang (ignore client prices) | AC-05, AC-06 | `orders-pricing.unit.test.ts` (9/9 passed); `orders-create.api.test.ts` (10/10 passed); `OperatorOrders.test.tsx` (2/2 passed) | **PASS** (`f972ec8`) |
| **BR-02** (F-02, F-03): Line Quantity Boundaries ($1 \le \text{qty} \le 10$, positive integer, stock clamp) | AC-07, AC-08 | `orders-pricing.unit.test.ts` (9/9 passed); `OperatorCatalog.test.tsx` (3/3 passed); `Checkout.test.tsx` (5/5 passed) | **PASS** (`f972ec8`) |
| **BR-03** (F-03): Inventory Availability, No Duplicate Lines & Atomic Transaction | AC-06, AC-08, AC-09, AC-10 | `orders-create.api.test.ts` (10/10 passed) | **PASS** (`f972ec8`) |
| **BR-04** (F-03, F-06): Historical Price Snapshot Immutability (`OrderItem.unitPriceAtOrder`) | AC-06, AC-10, AC-21 | `orders-create.api.test.ts` (10/10 passed); `operator-products.api.test.ts` (8/8 passed) | **PASS** (`f972ec8`) |
| **BR-05** (F-04, F-07, F-09): Customer Ownership & Privacy (cross-customer access returns `404`) | AC-11, AC-12, AC-28, AC-33, AC-36 | `orders-access.api.test.ts` (5/5 passed); `authorization.api.test.ts` (18/18 passed); `orders-reject-cancel.api.test.ts` (4/4 passed); `orders-payment.api.test.ts` (4/4 passed); `authorization-s2.api.test.ts` (3/3 passed); `authorization-all.api.test.ts` (36/36 passed) | **PASS** (`f972ec8`) |
| **BR-06** (F-05, F-08): Strict State Transition Lifecycle (`PLACED -> ACCEPTED` in S1; `7 × 7` S2 matrix; `409` on invalid) | AC-15, AC-16, AC-30, AC-31, AC-32 | `operator-orders.api.test.ts` (9/9 passed); `order-state-machine.unit.test.ts` (2/2 passed); `orders-fulfillment.api.test.ts` (4/4 passed) | **PASS** (`f972ec8`) |
| **BR-07** (F-01): Secure Credential Storage (`bcrypt` salt $\ge 10$, never exposed) | AC-01, AC-18 | `auth.api.test.ts` (12/12 passed); `persistence.api.test.ts` (4/4 passed) | **PASS** (`f972ec8`) |
| **BR-08** (F-01, F-05..F-11): Operator Scope & Role Restrictions (`OPERATOR` only -> `403` for `CUSTOMER`) | AC-13, AC-17, AC-23, AC-28, AC-33, AC-36 | `authorization.api.test.ts` (18/18 passed); `authorization-s2.api.test.ts` (3/3 passed); `operator-products.api.test.ts` (8/8 passed); `orders-reject-cancel.api.test.ts` (4/4 passed); `authorization-all.api.test.ts` (36/36 passed) | **PASS** (`f972ec8`) |
| **BR-09** (F-06): Catalog CRUD Validation (`priceMinor > 0`, unique `lower(name)`) & Soft-Deactivation | AC-19, AC-20, AC-21, AC-22 | `operator-products.api.test.ts` (8/8 passed) | **PASS** (`f972ec8`) |
| **BR-10** (F-07): Cancellation (`PLACED`) & Rejection (`PLACED`/`ACCEPTED` + `1..200` char reason) | AC-25, AC-26, AC-27 | `orders-reject-cancel.api.test.ts` (4/4 passed); `order-state-machine.unit.test.ts` (2/2 passed) | **PASS** (`f972ec8`) |
| **BR-11** (F-07): Atomic Inventory Restitution on `CANCELLED` / `REJECTED` (concurrency safe) | AC-25, AC-26, AC-27 | `orders-reject-cancel.api.test.ts` (4/4 passed) | **PASS** (`f972ec8`) |
| **BR-12** (F-08): Linear Extended Fulfillment (`ACCEPTED -> PREPARING -> READY -> COMPLETED`) | AC-30, AC-31, AC-32 | `orders-fulfillment.api.test.ts` (4/4 passed); `order-state-machine.unit.test.ts` (2/2 passed) | **PASS** (`f972ec8`) |
| **BR-13** (F-09): Simulated Payment Lifecycle (`UNPAID`, `PAID`, `FAILED`, retry, paid-cancel guard) | AC-32, AC-34..AC-38 | `orders-payment.api.test.ts` (4/4 passed); `OrderDetail.test.tsx` (4/4 passed) | **PASS** (`f972ec8`) |
| **BR-14** (F-10, F-11): Metrics Net Revenue Accuracy & Search/Filter Scoping | Mapped (`D2-13`, `D2-14`) | `search-filter.api.test.ts` (2/2 passed); `ResponsiveLayout.test.tsx` (3/3 passed) | **PASS** (`f972ec8`) |
| **NFR-01** (F-01, F-04, F-05..F-11): Auth & RBAC Enforcement | AC-01..04, AC-12, AC-13, AC-17, AC-23, AC-28, AC-33, AC-36 | `auth.api.test.ts` (12/12 passed); `authorization.api.test.ts` (18/18 passed); `authorization-s2.api.test.ts` (3/3 passed); `authorization-all.api.test.ts` (36/36 passed) | **PASS** (`f972ec8`) |
| **NFR-02** (F-02..F-09): Relational Data Persistence | AC-10, AC-19, AC-30, AC-34 | `persistence.api.test.ts` (4/4 passed); `session-persistence.api.test.ts` (1/1 passed); `migration-backfill.api.test.ts` (2/2 passed); `e2e-sprint2.api.test.ts` (3/3 passed) | **PASS** (`f972ec8`) |
| **NFR-03** (F-01, F-02): Seed Reproducibility & Idempotence | AC-18 | `persistence.api.test.ts` (4/4 passed); `seed-config.test.ts` (2/2 passed) | **PASS** (`f972ec8`) |
| **NFR-04** (All): Fresh Clone Reproducibility | — | `server` & `client` build OK; `.github/workflows/ci-docker.yml` | **PASS (CI Docker + local build)** (`f972ec8`) |
| **NFR-05** (F-03, F-12): Order Placement Latency | AC-06 | `performance-sla.api.test.ts` (2/2 passed); `performance.api.test.ts` (1/1 passed) | **PASS** (`f972ec8`) |
| **NFR-06** (F-12): Responsive UI Layout | — | `ResponsiveLayout.test.tsx` (3/3 passed); `nfr06-manual.md` (5 screens x 3 viewports) + RTL checks | **INCOMPLETE (MANUAL TODO(human))** (`f972ec8`) |
| **NFR-07** (F-01..F-11): Uniform Safe Error Envelope & Strict ID Validation | AC-02, AC-12, AC-20, AC-27, AC-36 | `order-id-validation.api.test.ts` (2/2 passed); `operator-products.api.test.ts` (8/8 passed); `orders-reject-cancel.api.test.ts` (4/4 passed); `orders-payment.api.test.ts` (4/4 passed); `authorization-s2.api.test.ts` (3/3 passed); `error-format.api.test.ts` (1/1 passed); `ErrorStates.test.tsx` (1/1 passed) | **PASS** (`f972ec8`) |
| **NFR-08** (F-06..F-09): Additive Migration & Backward-Compatible Schema Safety | — | `migration-backfill.api.test.ts` (2/2 passed) | **PASS** (`f972ec8`) |

---
# Part D — Verification Evidence, QA & Operations
## Final Test Counts
```text
Commit: f972ec8
Generated: 2026-12-10T11:43:50.005Z
server: files 35/35 passed (0 failed, 0 skipped), tests 167/168 passed (0 failed, 0 skipped, 1 todo)
client: files 16/16 passed (0 failed, 0 skipped), tests 50/52 passed (0 failed, 0 skipped, 2 todo)
```

# Evidence Pack — Final Delivery

Generated by `scripts/extract-evidence.sh` on 2569-12-10T11:50:02Z from commit `69685c6`.

## 1. Automated Test Excerpts & JSON Results

### 1.1 Domain / Cross-Feature Rule (`server/tests/sprint-3/lifecycle.api.test.ts`)
```ts

    const refetchBeforePay = await request(app).get(`/api/orders/${orderId}`).set("Cookie", cookieCust);
    expect(refetchBeforePay.status).toBe(200);
    expect(refetchBeforePay.body.order.status).toBe("READY");

    // Pay & complete
    const payRes = await request(app)
      .post(`/api/orders/${orderId}/pay`)
      .set("Cookie", cookieCust)
      .send({ outcome: "SUCCESS" });
    expect(payRes.status).toBe(200);
    expect(payRes.body.order.paymentStatus).toBe("PAID");

    const compRes = await request(app)
      .post(`/api/operator/orders/${orderId}/complete`)
      .set("Cookie", cookieOp);
    expect(compRes.status).toBe(200);
    expect(compRes.body.order.status).toBe("COMPLETED");

    // Re-fetch persisted order
    const persisted = await request(app).get(`/api/orders/${orderId}`).set("Cookie", cookieCust);
    expect(persisted.status).toBe(200);
    expect(persisted.body.order.status).toBe("COMPLETED");
    expect(persisted.body.order.totalMinor).toBe(50000);

    // Hand-computed revenue delta: 2 * 25000 = 50000 minor
    const afterStats = await request(app).get("/api/operator/analytics").set("Cookie", cookieOp);
    expect(afterStats.status).toBe(200);
    expect(afterStats.body.summary.netRevenueMinor).toBe(baselineRevenue + 50000);
  });
});
```
**JSON Result:** FD-05: Full Sprint 1-3 API Lifecycle & Rule Rejection completes place -> accept -> pay -> prepare -> ready -> complete, verifies revenue delta, and rejects unpaid completion (409) -> passed (78.79244599999993ms)

### 1.2 Access Restriction (`server/tests/sprint-3/authorization-all.api.test.ts`)
```ts

  const roleRestricted = protectedEndpoints.filter(
    (e) => !e.allowedRoles.includes("CUSTOMER") || !e.allowedRoles.includes("OPERATOR")
  );

  it.each(roleRestricted)(
    "rejects disallowed role with 403 on $method $path",
    async (spec: EndpointSpec) => {
      const target = spec.samplePath(ids);
      const forbiddenCookie = spec.allowedRoles.includes("CUSTOMER") ? cookieOp : cookieCust1;
      const req = request(app)[spec.method](target).set("Cookie", forbiddenCookie);
      const res = spec.body ? await req.send(spec.body) : await req;
      expect(res.status).toBe(403);
    }
  );

  const ownedEndpoints = protectedEndpoints.filter((e) => Boolean(e.otherCustomerPath));

  it.each(ownedEndpoints)(
    "hides cross-customer record with 404 and no data on $method $path",
    async (spec: EndpointSpec) => {
      const target = spec.otherCustomerPath!(ids);
      const req = request(app)[spec.method](target).set("Cookie", cookieCust1);
      const res = spec.body ? await req.send(spec.body) : await req;
      expect(res.status).toBe(404);
      expect(res.body.order).toBeUndefined();
    }
  );

  it("rejects logged-out session cookie with 401 on protected endpoint", async () => {
    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({ email: "customer1@example.com", password: demoPassword });
    const tempCookie = (Array.isArray(loginRes.headers["set-cookie"])
      ? loginRes.headers["set-cookie"][0]
      : loginRes.headers["set-cookie"]
```
**JSON Result:** 36/36 assertions passed (passed)

## 2. TDD RED -> GREEN Commit History & Logs

```text
363b527 test(fd-05): add all-endpoint authz matrix and full API lifecycle tests
1703079 feat(fd-03): central JSON error handler, Catalog Retry UI, and NFR-05 benchmark (GREEN)
d245baa test(fd-03): add failing NFR-07 error envelope and UI retry tests (RED)
7e0e583 test(d2): add failing F-11 search/filter & F-12 hardening tests (RED) (#114)
b0f00e2 feat(d2): D2-13 implement F-10 operator sales analytics dashboard (GREEN) (#113)
13bee4a test(d2): add failing F-10 operator analytics unit, API, UI, and E2E tests (RED) (#113)
2187b11 Merge pull request #127 from ShrekIsLife1/issue/d2-10-sprint2-regression-e2e
5415c60 test(d2): D2-10 Sprint 2 permission matrix, E2E suites, hardening & completion table (#110)
13c2111 feat(d2): D2-09 implement F-09 simulated payment and counter receipt (GREEN) (#109)
418b857 test(d2): add failing F-09 simulated payment API and UI tests (RED) (#109)
f58a82f feat(d2): D2-08 implement F-08 fulfillment statuses and statusHistory (GREEN) (#108)
50e8580 test(d2): add failing F-08 fulfillment lifecycle API and UI tests (RED) (#108)
```

- **Sprint 2 (`D2-07` Reject/Cancel):** [issue-07_D2-07_red.txt](../project-deliverable-2/evidence/issue-07_D2-07_red.txt) -> [issue-07_D2-07_green.txt](../project-deliverable-2/evidence/issue-07_D2-07_green.txt)
- **Sprint 3 (`D2-13` Analytics):** [issue-13_D2-13_red.txt](../project-deliverable-2/evidence/issue-13_D2-13_red.txt) -> [issue-13_D2-13_green.txt](../project-deliverable-2/evidence/issue-13_D2-13_green.txt)
- **Final Delivery (`FD-03` NFR-07/Retry):** [issue-03_red.txt](evidence/issue-03_red.txt) -> [issue-03_green.txt](evidence/issue-03_green.txt)

## 3. Two Issue / PR Chains Across Sprints

| Issue / Scope | PR | Branch | Author / Merger | Merged At | Release / Target |
|---|---|---|---|---|---|
| #128 release(d2): D2-11 Sprint 2 release (F-06..F-09) to main -> v0.2.0-sprint2 (#111) | PR #128 | `sprint2-staging` -> `main` | ClemDelGh / ClemDelGh | 2026-12-10T08:27:41Z | `v0.2.0-sprint2` |
| #135 feat(fd-03): F-12 uniform error envelope, Retry UI, NFR-05 benchmark & NFR-06 checklist (#144) | PR #135 | `issue/fd-03-hardening` -> `sprint3-staging` | ClemDelGh / ClemDelGh | 2026-12-10T11:26:40Z | `v1.0.0` |
| #138 Release v1.0.0: Sprint 3 & Final Delivery (#148) | PR #138 | `sprint3-staging` -> `main` | ClemDelGh / ClemDelGh | 2026-12-10T11:44:31Z | `v1.0.0` |

- **GitHub Project Kanban (`Kanban AttalHaterAccount`):** `D2-01`..`D2-16` (`#101`–`#116`) and `FD-01`..`FD-10` (`#142`–`#151`) are all **closed (`completed`)** and moved to **Done** (`https://github.com/users/ShrekIsLife1/projects/2`).

## 4. Release Tags & Sprint History

```text
v0.2.0-sprint2 823c22b 2026-12-10
v1.0.0 6a0f24a 2026-12-10
```

## 5. Required Human Screenshots (`📸 TODO(human)`)

1. 📸 TODO(human) — Normal customer journey in deployed UI (Catalog -> Checkout confirmation banner)
2. 📸 TODO(human) — Persisted order retrieval after browser reload on My Orders
3. 📸 TODO(human) — UI rule rejection (e.g., unpaid order completion 409 or invalid quantity)
4. 📸 TODO(human) — Deployed version / health page (`/api/health` showing `v1.0.0`)
5. 📸 TODO(human) — GitHub Project / Kanban board status at submission
6. 📸 TODO(human) — GitHub PR review screenshot (e.g., PR #138 release review)

# Quality Assurance Pack — Final Delivery (`v1.0.0`)

## 1. Independent UAT Re-Test Sheet (MANUAL)

> **Instructions:** Partner team (`Ar/Ma`) or independent testers execute these cases on the **final deployed** `v1.0.0` URL and fill `Tester`, `Version`, `Actual`, and `Result` (`PASS` / `FAIL`). Cases touching Sprint 2/3 journeys are marked **Re-test required**.

| Case | Journey / Title | Tester | Version | Expected | Actual | Result |
|---|---|---|---|---|---|---|
| **UAT-01** | Multi-Item Order Placement with Server Pricing Verification *(Re-test required)* | ⬜ TODO(human) | ⬜ | `201 Created`, server price snapshot, stock decremented, confirmation banner | ⬜ TODO(human) | ⬜ TODO(human) |
| **UAT-02** | Input Boundaries, Zero-Stock & Inactive Item Protection *(Re-test required)* | ⬜ TODO(human) | ⬜ | Quantity clamped `1..min(10, stock)`, inactive/overstock rejected `400` | ⬜ TODO(human) | ⬜ TODO(human) |
| **UAT-03** | Order Ownership Isolation & Role Segregation *(Re-test required)* | ⬜ TODO(human) | ⬜ | Other customer's order -> `404`; `CUSTOMER` on operator route -> `403` | ⬜ TODO(human) | ⬜ TODO(human) |
| **UAT-04** | Order State Machine, Duplicate-Accept Guard & Persistence *(Re-test required)* | ⬜ TODO(human) | ⬜ | Invalid transition -> `409`; reload & restart preserve state | ⬜ TODO(human) | ⬜ TODO(human) |
| **UAT-05** | Authentication Boundaries, Session Invalidation & Back-Button Protection | ⬜ TODO(human) | ⬜ | Logout clears cookie; unauthenticated -> `401` | ⬜ TODO(human) | ⬜ TODO(human) |
| **UAT-06** | Full Lifecycle incl. Simulated Payment & Completion Guard *(New — Re-test required)* | ⬜ TODO(human) | ⬜ | Unpaid `READY -> COMPLETED` rejected `409`; `PAID` completes cleanly | ⬜ TODO(human) | ⬜ TODO(human) |
| **UAT-07** | Customer Cancel & Operator Reject Restore Stock Atomically *(New — Re-test required)* | ⬜ TODO(human) | ⬜ | `CANCELLED`/`REJECTED` restores `stockQuantity` and records history | ⬜ TODO(human) | ⬜ TODO(human) |
| **UAT-08** | Operator Sales Analytics Matches Expected Arithmetic *(New — Re-test required)* | ⬜ TODO(human) | ⬜ | `netRevenueMinor` excludes cancelled/rejected; totals match orders | ⬜ TODO(human) | ⬜ TODO(human) |

---

## 2. Defect Register (Updated Final Status)

| Defect ID | Severity | Affected Behavior | Final Status | Fix / Re-test Version | Blockers |
|---|---|---|---|---|---|
| **#83 (`UAT-DEF-01`)** | Major | Checkout confirmation banner unmounted on tab switch (`client/src/App.tsx`) | **Closed & Verified** | `e4749bb` / `v1.0.0` | None |
| **#84 (`UAT-DEF-02`)** | Critical | Order ID float/invalid coercion (`orders.ts`, `operatorOrders.ts`) | **Closed & Verified** | `e4749bb` / `v1.0.0` | None |
| **#85 (`UAT-DEF-03`)** | Minor | Cart quantity selector exceeded `stockQuantity < 10` | **Closed & Verified** | `e4749bb` / `v1.0.0` | None |
| **#86 (`UAT-DEF-04`)** | Minor | Operator Queue currency format used `THB` instead of `฿` | **Closed & Verified** | `e4749bb` / `v1.0.0` | None |
| **L5-04** | Operational | Cloud SQL `s3c35c9bd-pg` paused (`activation-policy=NEVER`) between sessions | **Operational / Tracked** | Re-verified on deploy | Start Cloud SQL before live demo/UAT |

---

## 3. Definition-of-Done Review

| Criterion | Evidence Pointer | Status |
|---|---|---|
| **Required behavior (`F-01`–`F-12`, P0 `F-10` complete)** | `docs/final-delivery/completion-table.md`, `docs/final-delivery/traceability-final.md` | **Met** (code/API/unit; `NFR-06` manual pending) |
| **Automated tests & clean builds** | `docs/final-delivery/evidence/final-counts.txt` (`server` 35/35 files, 167/168 tests; `client` 16/16 files, 50/52 tests) | **Met** |
| **Review / integration (PRs + TDD RED->GREEN)** | `docs/final-delivery/evidence.md`, PRs `#134`–`#138` (`sprint3-staging` -> `main`) | **Met** |
| **Independent acceptance (UAT + Post-deploy)** | `docs/final-delivery/qa.md` §1, `docs/final-delivery/post-deploy.md` | **Partial** (`⬜ TODO(human)` on live `v1.0.0`) |
| **Deployment (`v1.0.0` tag + Cloud Run)** | Git tag `v1.0.0` (`bfc160d`), `.github/workflows/deploy.yml`, `/api/health` | **Met** (live DB check in `post-deploy.md`) |
| **Documents & configuration** | `docs/final-delivery/setup-summary.md`, `docs/sprints/sprint-3/definition-of-done.md`, `README.md` | **Met** |

---

## 4. Known Defects, Limitations & Technical Debt

| Item | Category | Impact | Sensible Next Action |
|---|---|---|---|
| `NFR-06` Responsive UI visual check (`375/768/1920px`) | Limitation (Manual verification) | Automated RTL layout tests pass (`ResponsiveLayout.test.tsx`), but live browser visual sign-off is pending | Human tester completes `docs/final-delivery/nfr06-manual.md` with screenshots |
| `L5-04` Cloud SQL `activation-policy=NEVER` | Operational constraint | `/api/ready` returns `503` while DB instance is stopped for cost control | Ensure Cloud SQL is started before live demo, UAT, and grading |
| Pre-existing skipped/todo tests (`categories.test.ts` 1 skipped, 1 server todo, 2 client todos) | Technical debt | Legacy Lab 1 / placeholder tests remain skipped/todo and are excluded from pass counts | Clean up or implement in post-course maintenance; zero impact on `F-01`–`F-12` |

# UniMerch Setup & Operations Summary

- **Dependencies:** Node.js >= 20, npm >= 10, PostgreSQL 16+, Docker (optional for container build).
- **Server Env Vars:** `DATABASE_URL`, `PORT`, `SESSION_SECRET`, `CORS_ORIGIN`, `NODE_ENV`, `MAX_QTY_PER_LINE`, `GIT_SHA`, `SEED_PASSWORD`.
- **Client Env Vars:** `VITE_API_URL`.
- **Install & Build:**
  - `cd server && npm ci && npx prisma generate && npm run build`
  - `cd client && npm ci && npm run build`
- **Database Migrate & Seed:**
  - `cd server && npx prisma migrate deploy && npx prisma db seed`
- **Run Locally:**
  - Server: `cd server && npm run dev` (or `npm start` after build)
  - Client: `cd client && npm run dev`
- **Verify (Tests + Traceability):** `bash scripts/final-verify.sh`
- **Docker Smoke:**
  - `docker build -t unimerch-app --build-arg GIT_SHA=$(git rev-parse --short HEAD) .`
  - `docker run --rm -p 3000:3000 -e DATABASE_URL=... -e SESSION_SECRET=... unimerch-app`
- **Deploy (Lab 5 Pipeline):** Push/merge to `main` (or run GitHub Actions deploy workflow) -> Cloud Run (`s3c35c9bd-4d7hbszvwq-as.a.run.app`) builds image, runs `prisma migrate deploy`, serves `/api/health`.
- **Test Accounts (labels & roles only; credentials via private handoff):**
  - `customer1@example.com`, `customer2@example.com`, `customer3@example.com` (`CUSTOMER`)
  - `operator1@example.com`, `operator2@example.com` (`OPERATOR`)

# Post-Deploy Verification & Durability Template (MANUAL)

> **Instructions for human testers:** Execute these steps against the deployed Cloud Run URL on tag `v1.0.0`. Leave no row blank before final submission; record actual observed results, your initials, timestamp, and deployed `/api/health` version.

| Step | Expected | Actual | Who | Time | Version |
|---|---|---|---|---|---|
| 1. Customer login (`customer1`) | Redirects to Catalog; session cookie set | ⬜ TODO(human) | ⬜ | ⬜ | ⬜ |
| 2. Place multi-item order | `201 Created`, status `PLACED`, stock decremented | ⬜ TODO(human) | ⬜ | ⬜ | ⬜ |
| 3. Operator login (`operator1`) & Accept | Status `ACCEPTED`, moves out of incoming queue | ⬜ TODO(human) | ⬜ | ⬜ | ⬜ |
| 4. Customer Pay (Simulated `SUCCESS`) | `paymentStatus = PAID`, Digital Counter Receipt shown | ⬜ TODO(human) | ⬜ | ⬜ | ⬜ |
| 5. Operator Prepare -> Ready -> Complete | Transitions cleanly to `COMPLETED` | ⬜ TODO(human) | ⬜ | ⬜ | ⬜ |
| 6. Customer reload My Orders | Order still visible as `COMPLETED` & `PAID` | ⬜ TODO(human) | ⬜ | ⬜ | ⬜ |
| 7. Forbidden call (`CUSTOMER` -> `/api/operator/analytics`) | `403 Forbidden` `{ "error": "..." }` | ⬜ TODO(human) | ⬜ | ⬜ | ⬜ |
| 8. Durability: place synthetic order, redeploy/restart Cloud Run revision, re-fetch order | Synthetic order ID & items remain intact after revision restart | ⬜ TODO(human) | ⬜ | ⬜ | ⬜ |

---
# Part E — Video Presentation
- **Video Title:** CPE 334 Final Delivery — UniMerch Campus Store (`v1.0.0`)
- **YouTube URL (Unlisted):** ⬜ TODO(human)
- **Release Tag:** `v1.0.0` (`6a0f24a`)

# UniMerch Final Delivery Video Script (<= 4 min)

- **Target URL:** `https://s3c35c9bd-4d7hbszvwq-as.a.run.app` (`v1.0.0`)
- **Presenters:** Cl (`Clément Delrieu`) & Ba (`Baptiste Carré`) — alternating segments

## Script Segments
1. **[0:00–0:30] Intro & Version (Cl):** Team names, CPE 334 Theme 4 (UniMerch Campus Store), open `/api/health` + UI showing deployed `v1.0.0`.
2. **[0:30–1:15] Customer Order & Payment (Ba):** Login as `customer1@example.com`, place multi-item order (`PLACED`), inspect stock decrement, trigger simulated payment (`SUCCESS` -> `PAID` + Digital Counter Receipt).
3. **[1:15–2:00] Operator Fulfillment (Cl):** Login as `operator1@example.com`, accept -> prepare -> ready -> complete (`COMPLETED`); switch back to customer and reload to show persisted `COMPLETED`.
4. **[2:00–2:30] Cancel & Stock Restore + Summary (Ba):** Place a second order, cancel it (`CANCELLED`), show catalog stock restored, open Operator Sales Analytics (`netRevenueMinor` excludes cancelled).
5. **[2:30–3:15] Business Rule & AuthZ Rejections (Cl):** Attempt completing an unpaid order (`409 Conflict` shown in UI) and run `curl` as customer against `/api/operator/analytics` (`403 Forbidden`).
6. **[3:15–4:00] Completion & Limitations (Ba):** Show `completion-table.md` (`F-01`–`F-12` status, `35/35` server & `16/16` client suites) and state known limitations (`NFR-06` manual check, `L5-04` DB pause).

## Timestamp Index Template (Fill After Recording)
| Time | Segment |
|---|---|
| `⬜ 0:00` | Team, Theme, Deployed `v1.0.0` |
| `⬜ 0:30` | Customer Order & Simulated Payment |
| `⬜ 1:15` | Operator Fulfillment (`ACCEPTED` -> `COMPLETED`) |
| `⬜ 2:00` | Cancel Stock Restore & Operator Analytics |
| `⬜ 2:30` | Business Rule (`409`) & RBAC (`403`) Rejection |
| `⬜ 3:15` | Completion Summary & Known Limitations |
