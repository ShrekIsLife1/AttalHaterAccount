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
