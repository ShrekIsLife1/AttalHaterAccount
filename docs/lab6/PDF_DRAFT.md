# Lab 6 — Independent User Acceptance Testing and Defect Management

> **Status legend:** ✅ done · 🟡 partial · ⬜ missing · 📸 screenshot needed

---

## Front Page 🟡 (L6-01)

- **Course:** CPE334 — Introduction to Software Engineering in the Age of AI Agents (Semester 1/2026)
- **Product Team (T1 — UniMerch):**
  - **Clément Dominique Delrieu** — Student ID `69540460016` (`@ClemDelGh`)
  - **Baptiste Carré** — Student ID `69540460014` (`@ShrekIsLife1`)
- **Partner / Independent UAT Team (T2 — Money Logger):**
  - **Ari** — Student ID `69540460006`
  - **Mathys** — Student ID `69540460017`
  - Partner Repository: `https://github.com/Matos07/group_project_ari_mathys`
- **Theme / Context:** Theme 4 — E-Commerce / Ordering System (**UniMerch Campus Store**, roles: `CUSTOMER`, `OPERATOR`)
- **Repository URL:** `https://github.com/ShrekIsLife1/AttalHaterAccount`
- **Sprint 1 Scope:** `F-01` through `F-05` (`AC-01` through `AC-18`) — Sprint 2 (`F-06`–`F-09`) and Sprint 3 (`F-10`–`F-12`) excluded
- **Sprint 1 Baseline Tag / Commit:** `v0.1.0-sprint1` (`b011f66ff4a5dd891d441ba54d8089769c84af27`)
- **Tested Deployed Release Commit:** `e48e549df7afce0e64e42ab61fab44f9fbf67876` (Lab 5 Cloud Run release; Sprint 1 scope and contract unchanged)
- **Deployed URL:** `https://s3c35c9bd-4d7hbszvwq-as.a.run.app`
- **Deployed Cloud Run Revision:** `⬜ TODO(human): record exact Cloud Run revision name (e.g. s3c35c9bd-000xx-xxx)`
- **Independent UAT Testers (of UniMerch):** Ari (`69540460006`), Mathys (`69540460017`)
- **Final UAT Decision (on UniMerch):** `⬜ TODO(human): pending independent UAT execution and sign-off by T2`

---

## Contents Table ⬜ (L6-15)

| Section | Pages | Main IDs / Evidence IDs | Status |
|---|---|---|---|
| **Front Page & Version Table** | `⬜` | Baseline `b011f66` / `e48e549`, `EV-A-01` | 🟡 |
| **Part A — UAT Preparation and Handoff (T1 Product Team)** | `⬜` | `F-01`–`F-05`, `AC-01`–`AC-18`, `UAT-01`–`UAT-05`, Appendix A.1 | 🟡 |
| **Part B — Independent Execution on Partner App (T1 UAT Team)** | `⬜` | `EV-B-01`–`EV-B-05` | ✅ |
| **Part C — Defect Reporting and Triage** | `⬜` | `EV-C-01`, `EV-C-02`, `#83`–`#86` | ✅ |
| **Part D — Resolution, RED/GREEN, Redeploy, Retest & Decision** | `⬜` | `⬜` | ⬜ |
| **Contributions, AI Use, Limitations & Appendices** | `⬜` | `⬜` | ⬜ |

---

## Version Table 🟡 (L6-01)

| Milestone | Git Tag / Commit | Deployed Revision / URL | Notes |
|---|---|---|---|
| **Sprint 1 Baseline** | `v0.1.0-sprint1` (`b011f66ff4a5dd891d441ba54d8089769c84af27`) | — (local/pre-GCP) | Original Sprint 1 feature & contract freeze (`F-01`–`F-05`, `AC-01`–`AC-18`). |
| **Tested Baseline Release (Lab 5 GCP)** | `main` @ `e48e549df7afce0e64e42ab61fab44f9fbf67876` | `https://s3c35c9bd-4d7hbszvwq-as.a.run.app` · Revision: `⬜ TODO(human)` | Newer than `v0.1.0-sprint1` due to Lab 5 containerization, CI/CD, and smoke-test scripts; **Sprint 1 functional scope and contracts are unchanged**. Verified via `GET /api/version` (`EV-A-01`). |
| **Defective Commit(s)** | `main` @ `548ff0ee1e1952181a9dc1121053613a37517b31` | `https://s3c35c9bd-4d7hbszvwq-as.a.run.app` (Rev 1) | Same Sprint 1 runtime code as `e48e549` (following revert #72 on `main`); 4 Minor defects (`#83`–`#86`) received from T2 and accepted in `L6-08`. |
| **Test Changes (RED)** | *Pending* | — | — |
| **Fix Commit(s) (GREEN)** | *Pending* | — | — |
| **Corrected Main Release** | *Pending* | — | — |

---

## Part A — UAT Preparation and Handoff (Product Team: T1)

### A.1 Baseline Release & Version Verification 🟡 (L6-01)

- **Deployed URL:** `https://s3c35c9bd-4d7hbszvwq-as.a.run.app`
- **Verification Endpoints:**
  - `GET /api/version` → `{"commit":"e48e549df7afce0e64e42ab61fab44f9fbf67876"}` (matches `git rev-parse HEAD` on `main`)
  - `GET /api/ready` → `{"status":"ready","db":"connected"}`
  - `GET /api/health` → `{"status":"ok","service":"TokTickIT API"}`
- **External Network Reachability Check (by `@ShrekIsLife1`):** `⬜ TODO(human): Ba to confirm https://s3c35c9bd-4d7hbszvwq-as.a.run.app is reachable from outside Cl's network`
- **Evidence:**
  - `EV-A-01` (`docs/lab6/evidence/EV-A-01_L6-01_baseline-version-and-health.txt`): AUTOMATED — `git rev-parse HEAD`, `git log -1`, `b011f66` metadata, and live `curl` outputs for `/api/version`, `/api/ready`, `/api/health` captured at `2026-11-29 16:01 +07:00`.
  - `EV-A-02` (`📸 TODO(human)`): Screenshot of the deployed app in browser showing the running UI / `/api/version` response and Cloud Run revision name.

### A.2 Tested Sprint 1 Scope & Explicit Exclusions ✅ (L6-01)

**In-Scope (Delivered Sprint 1 Features & Acceptance Criteria, per `docs/traceability.md`):**
- **F-01 — Session Auth & RBAC (`CUSTOMER`, `OPERATOR`):** `AC-01` (login + HttpOnly cookie), `AC-02` (generic 401 on invalid credentials), `AC-03` (401 on unauthenticated protected routes), `AC-04` (logout clears session & cookie), `AC-13` (customer receives 403 on operator routes), `AC-17` (operator receives 403 on customer order creation), `AC-18` (idempotent seed accounts).
- **F-02 — Authoritative Catalog & Real-Time Stock:** `AC-05` (`GET /api/products` returns active products with `priceMinor` integer pricing and stock availability; inactive items excluded), `AC-18` (seeded products).
- **F-03 — Multi-Item Order Creation, Server Pricing & Atomic Decrement:** `AC-06` (atomic `PLACED` order creation, `unitPriceAtOrder` snapshot, stock decrement, HTTP 201), `AC-07` (empty/missing items rejected with 400), `AC-08` (insufficient stock aborted with 400, inventory unchanged), `AC-09` (inactive product rejected with 400), `AC-10` (persistence across server restart).
- **F-04 — Customer Order History & Ownership Isolation:** `AC-11` (`GET /api/orders` lists own orders newest-first), `AC-12` (`GET /api/orders/:id` for another customer's order returns 404 with zero metadata leaked).
- **F-05 — Operator Order Queue & State Transition:** `AC-14` (`GET /api/operator/orders` lists `PLACED` orders oldest-first), `AC-15` (`PATCH /api/operator/orders/:id/accept` transitions `PLACED -> ACCEPTED` with `operatorId` and `acceptedAt`), `AC-16` (re-accepting an `ACCEPTED` order returns 409 Conflict).

**Explicitly Out of Scope (Not Accepted or Rejected in Lab 6):**
- **Sprint 2:** `F-06` (Operator Catalog & Stock Management CRUD), `F-07` (Order Cancellation & Rejection with Stock Rollback), `F-08` (Extended Fulfillment Lifecycle `PREPARING -> READY -> COMPLETED`), `F-09` (Simulated Payment & Digital Counter Receipt).
- **Sprint 3:** `F-10` (Operator Metrics & Sales Dashboard), `F-11` (Advanced Search & Filtering), `F-12` (System Hardening, Responsive Viewports & Performance Tuning).

### A.3 UAT Case Suite ✅ (L6-02)

The UAT case suite defines executable scenarios for the independent UAT Team (T2 — Money Logger). It covers all 4 mandatory categories (plus an authentication lifecycle boundary case) and exercises the key implemented Sprint 1 Acceptance Criteria (`AC-01` through `AC-18`).

#### A.3.1 Case Suite Summary Matrix

| ID | Title | Category | Primary Role | Linked ACs | Dependencies / Sequence |
|---|---|---|---|---|---|
| **UAT-01** | Multi-Item Order Creation & Server Pricing | Normal Domain Journey | `customer1` | `AC-05`, `AC-06`, `AC-11`, `AC-18` | Independent (Can run first on fresh catalog). |
| **UAT-02** | Input Boundaries & Stock Protection | Business Rule / Boundary | `customer1` | `AC-07`, `AC-08`, `AC-09` | Independent (Requires catalog with stock). |
| **UAT-03** | Order Ownership Isolation & Role Segregation | Forbidden Role / Ownership | `customer1`, `customer2` | `AC-03`, `AC-12`, `AC-13`, `AC-17` | Follows `UAT-01` (Uses order created in `UAT-01`). |
| **UAT-04** | State Transition, Re-Accept Guard & Persistence | State / History / Persistence | `customer1`, `operator1` | `AC-10`, `AC-14`, `AC-15`, `AC-16` | Follows `UAT-01` (Accepts the order from `UAT-01`). |
| **UAT-05** | Authentication Boundaries & Session Cleanup | Authentication Lifecycle | Unauthenticated | `AC-01`, `AC-02`, `AC-04` | Completely independent. |

#### A.3.2 Test Accounts Reference (Labels Only — No Secrets)

| Label | Role | Seeded Email | Intended Usage |
|---|---|---|---|
| `customer1` | `CUSTOMER` | `customer1@example.com` | Primary purchasing journey, cart, order submission, view own orders. |
| `customer2` | `CUSTOMER` | `customer2@example.com` | Boundary verification: attempts to view `customer1`'s order data. |
| `operator1` | `OPERATOR` | `operator1@example.com` | Order fulfillment queue processing, single-step acceptance. |

> [!IMPORTANT]
> Actual passwords must **never** be committed to Git or written in UAT documents. Credentials are provided to the UAT Team privately via the course handoff channel (see `docs/lab6/handoff.md`).

#### A.3.3 Detailed Executable Cases

##### UAT-01: Multi-Item Order Placement with Server Pricing Verification
- **Test ID:** `UAT-01` · **Category:** Normal Domain Journey
- **Linked Requirement / ACs:** `FR-05`, `FR-06`, `BR-01`, `BR-02`, `BR-03`, `AC-05`, `AC-06`, `AC-11`, `AC-18`
- **Purpose:** Verify that an authenticated customer can browse active products, add multiple distinct items with quantities to the cart, review the calculated server total, submit the order, verify atomic inventory reduction, and see the newly created order in "My Orders" with status `PLACED`.
- **Primary Actor / Role:** `customer1` (`CUSTOMER`)
- **Preconditions:** Deployed application accessible at `https://s3c35c9bd-4d7hbszvwq-as.a.run.app`. Database seeded with initial catalog (Hoodie stock $\ge 25$, T-Shirt stock $\ge 50$).
- **Synthetic Inputs:**
  - Product 1: "UniMerch Classic Hoodie" (ID: 1, Unit Price: 590.00 THB = 59,000 satang) — Quantity: `2`
  - Product 2: "UniMerch Heritage T-Shirt" (ID: 2, Unit Price: 290.00 THB = 29,000 satang) — Quantity: `1`
- **Numbered Execution Actions:**
  1. Open browser and navigate to `https://s3c35c9bd-4d7hbszvwq-as.a.run.app/login`.
  2. Log in using `customer1` credentials.
  3. Observe successful redirection to the Product Catalog (`/catalog` or `/`). Note initial displayed stock:
     - "UniMerch Classic Hoodie": stock is 25.
     - "UniMerch Heritage T-Shirt": stock is 50.
  4. Set quantity for "UniMerch Classic Hoodie" to `2` and add to cart.
  5. Set quantity for "UniMerch Heritage T-Shirt" to `1` and add to cart.
  6. Open Cart / Checkout view (`/checkout`).
  7. Verify displayed line subtotals and grand total:
     - Line 1 Subtotal: $2 \times 590.00\text{ THB} = 1,180.00\text{ THB}$
     - Line 2 Subtotal: $1 \times 290.00\text{ THB} = 290.00\text{ THB}$
     - **Grand Total Calculation:**
       $$\text{Grand Total} = 1,180.00 + 290.00 = 1,470.00\text{ THB}\quad (147,000\text{ satang})$$
  8. Click "Place Order" (submits `POST /api/orders`).
  9. Wait for order confirmation view (`/orders/:id`). Record generated Order ID (e.g. `1` or `ord_xxx`).
  10. Navigate to "My Orders" (`/orders`) from the navbar.
- **Specific Expected Results:**
  - Order submission succeeds with HTTP 201 Created.
  - Confirmation screen shows Order ID, Placement Timestamp, and Status Badge explicitly set to `PLACED` (blue badge).
  - Order detail displays exact frozen snapshot prices (`unitPriceAtOrder`):
    - "UniMerch Classic Hoodie": unit price 590.00 THB, quantity 2, subtotal 1,180.00 THB.
    - "UniMerch Heritage T-Shirt": unit price 290.00 THB, quantity 1, subtotal 290.00 THB.
  - Total order amount is explicitly **1,470.00 THB** ($147,000$ satang).
  - In "My Orders" (`/orders`), the new order appears at the top of the list (sorted newest first, `createdAt DESC`).
  - Return to Catalog: "UniMerch Classic Hoodie" stock reflects atomic decrement: $25 - 2 = 23$; "UniMerch Heritage T-Shirt" reflects $50 - 1 = 49$.

##### UAT-02: Input Boundaries, Zero-Stock & Inactive Item Protection
- **Test ID:** `UAT-02` · **Category:** Business-Rule / Boundary Case
- **Linked Requirement / ACs:** `FR-05`, `BR-02`, `BR-06`, `AC-07`, `AC-08`, `AC-09`
- **Purpose:** Validate that invalid line quantities (0, -1, > 10, decimal values), zero-stock items, and inactive items are rejected with visible user errors, and that inventory and order records remain completely unchanged.
- **Primary Actor / Role:** `customer1` (`CUSTOMER`)
- **Preconditions:** Logged in as `customer1`. Catalog includes seeded item "Metal Ballpoint Pen Set" with `stockQuantity = 0` and inactive item "Vintage Canvas Tote Bag" (`isActive = false`).
- **Synthetic Inputs:** Quantity `0`, Quantity `11`, Empty cart, Zero-stock item ("Metal Ballpoint Pen Set"), Inactive item ("Vintage Canvas Tote Bag").
- **Numbered Execution Actions:**
  1. On Catalog, attempt to enter quantity `0` or negative quantity `-1` for any product in the input field.
  2. Attempt to add or checkout with quantity `0`.
  3. Attempt to set quantity to `11` (exceeding maximum line limit of 10).
  4. Inspect catalog for zero-stock product "Metal Ballpoint Pen Set" (Stock: 0). Observe product card state.
  5. Attempt to add "Metal Ballpoint Pen Set" to cart or click "Order Now".
  6. Inspect the catalog for inactive product "Vintage Canvas Tote Bag" (`isActive: false`).
  7. If testing via API, issue `POST /api/orders` with `{ productId: <pen_set_id>, quantity: 1 }`.
  8. Check "My Orders" (`/orders`) list.
- **Specific Expected Results:**
  - **Quantity $\le 0$ & $> 10$ Rejection:** Client-side form blocks submission or server rejects with `HTTP 400 Bad Request`. A clear error message is displayed (e.g. *"Quantity must be between 1 and 10"*).
  - **Zero-Stock Protection (`AC-08`):** "Metal Ballpoint Pen Set" displays an "Out of Stock" indicator. "Add to Cart" button is disabled. If submitted via API, server responds with `HTTP 400 Bad Request` and error body indicating insufficient inventory.
  - **Inactive Product Isolation (`AC-09`):** "Vintage Canvas Tote Bag" is **completely omitted** from the Catalog UI (`isActive = false`). Direct API submission with its product ID returns `HTTP 400 Bad Request`.
  - **Negative Assertion (No Side Effects):** No order record is created in the database. Customer order count in "My Orders" does **not** increase. Stock quantities for all products remain strictly untouched.

##### UAT-03: Order Ownership Isolation & Role Segregation
- **Test ID:** `UAT-03` · **Category:** Forbidden Role / Ownership Case
- **Linked Requirement / ACs:** `FR-08`, `BR-05`, `BR-08`, `NFR-01`, `AC-03`, `AC-12`, `AC-13`, `AC-17`
- **Purpose:** Prove strict data isolation and role boundaries: a customer cannot view another customer's order by direct URL (must return 404 without leaking metadata), a customer cannot access operator fulfillment queues, and an operator cannot place customer orders.
- **Primary Actor / Role:** `customer1` (`CUSTOMER`), `customer2` (`CUSTOMER`), `operator1` (`OPERATOR`)
- **Preconditions:** Order placed by `customer1` during `UAT-01` (record Order ID, e.g. `1`).
- **Synthetic Inputs:** Target Order URL `/orders/<order1_id>` and API endpoint `/api/orders/<order1_id>`.
- **Numbered Execution Actions:**
  1. While logged in as `customer1`, confirm order `<order1_id>` is accessible at `https://s3c35c9bd-4d7hbszvwq-as.a.run.app/orders/<order1_id>`.
  2. Click "Logout". Confirm session is cleared.
  3. Log in as `customer2` (`customer2@example.com`).
  4. In the browser address bar, directly navigate to `https://s3c35c9bd-4d7hbszvwq-as.a.run.app/orders/<order1_id>`.
  5. Observe the response and UI display.
  6. (API Verification) Send `GET https://s3c35c9bd-4d7hbszvwq-as.a.run.app/api/orders/<order1_id>` with `customer2` session cookie.
  7. As `customer2`, attempt to navigate directly to the operator portal at `/operator/orders`.
  8. Log out from `customer2` and log in as `operator1` (`operator1@example.com`).
  9. As `operator1`, attempt to place an order via `POST /api/orders`.
- **Specific Expected Results:**
  - **Ownership Isolation (`AC-12`):** When `customer2` navigates to `customer1`'s order URL, the application displays a "Not Found" error screen (HTTP 404).
  - **Zero Information Leakage:** Response payload is `{ "error": "Order not found" }`. No customer name, email, items, prices, or status metadata are leaked. The system behaves identically whether the order exists for another user or does not exist at all.
  - **Customer Role Boundary (`AC-13`):** When `customer2` navigates to `/operator/orders`, access is blocked: UI redirects to `/catalog` or renders a `403 Forbidden` unauthorized screen. No operator queues or customer orders are displayed.
  - **Operator Role Boundary (`AC-17`):** When `operator1` attempts `POST /api/orders`, server returns `HTTP 403 Forbidden`. Operators are strictly prohibited from generating purchases.

##### UAT-04: Order State Machine, Duplicate-Accept Guard & Persistence
- **Test ID:** `UAT-04` · **Category:** State / History / Persistence Case
- **Linked Requirement / ACs:** `FR-09`, `FR-10`, `BR-04`, `AC-10`, `AC-14`, `AC-15`, `AC-16`
- **Purpose:** Validate state transition integrity (`PLACED -> ACCEPTED`), verify that operator queue updates correctly, prove duplicate acceptance is rejected with HTTP 409 Conflict without side effects, and verify persistence across page reloads and re-logins.
- **Primary Actor / Role:** `customer1` (`CUSTOMER`), `operator1` (`OPERATOR`)
- **Preconditions:** Pending order from `UAT-01` in status `PLACED`.
- **Synthetic Inputs:** Target Order ID `<order1_id>`.
- **Numbered Execution Actions:**
  1. Log in as `operator1` (`operator1@example.com`).
  2. Navigate to "Incoming Orders" (`/operator/orders`).
  3. Verify that order `<order1_id>` is visible in the incoming queue, sorted oldest first (`createdAt ASC`), with status `PLACED`, customer email `customer1@example.com`, and total `1,470.00 THB`.
  4. Click the "Accept Order" button on order `<order1_id>`.
  5. Observe UI state transition and network response (`PATCH /api/operator/orders/<order1_id>/accept`).
  6. Refresh the page (`F5`). Verify the order has moved out of the pending queue.
  7. (Duplicate Transition Guard) Via browser DevTools / curl, issue a duplicate `PATCH /api/operator/orders/<order1_id>/accept` using `operator1` session cookie.
  8. Log out from `operator1`.
  9. Log in as `customer1` (`customer1@example.com`).
  10. Navigate to "My Orders" (`/orders`) and click on order `<order1_id>`.
  11. Refresh the browser page (`Ctrl+F5`) and verify state persistence.
- **Specific Expected Results:**
  - **State Transition (`AC-15`):** Acceptance returns `HTTP 200 OK`. The order status changes from `PLACED` to `ACCEPTED`. `acceptedAt` timestamp and operator ID are stamped.
  - **Operator Queue Behavior (`AC-14`):** The accepted order is removed from the pending queue. Queue total decreases by 1.
  - **Double-Accept Rejection (`AC-16`):** The duplicate acceptance attempt fails with **`HTTP 409 Conflict`** and body `{ "error": "Order is already accepted" }`. Order status, items, and `acceptedAt` timestamp remain completely unchanged.
  - **Customer Visibility & Persistence (`AC-10`, `AC-11`):** In `customer1`'s order list and order detail view, the status badge now displays `ACCEPTED` (green badge). All snapshot line items (Hoodie × 2, T-Shirt × 1) and grand total (1,470.00 THB) persist exactly across re-logins and hard reloads.

##### UAT-05: Authentication Boundaries, Session Invalidation & Back-Button Protection
- **Test ID:** `UAT-05` · **Category:** Authentication Lifecycle
- **Linked Requirement / ACs:** `FR-01`, `FR-02`, `FR-03`, `BR-07`, `NFR-01`, `AC-01`, `AC-02`, `AC-04`
- **Purpose:** Validate that invalid credentials return identical generic error messages without username enumeration, that session cookies are invalidated on logout, and that browser back navigation does not reveal authenticated data.
- **Primary Actor / Role:** Unauthenticated visitor, `customer1`
- **Preconditions:** Logged out state.
- **Synthetic Inputs:** Case A (`unknown.user@example.com` + `RandomPassword999!`), Case B (`customer1@example.com` + `WrongPassword123!`), Case C (Valid `customer1` credentials).
- **Numbered Execution Actions:**
  1. Navigate to `https://s3c35c9bd-4d7hbszvwq-as.a.run.app/login`.
  2. Attempt login with non-existent email `unknown.user@example.com` and password `RandomPassword999!`. Observe error text.
  3. Attempt login with existing user `customer1@example.com` and incorrect password `WrongPassword123!`. Observe error text.
  4. Log in with valid credentials for `customer1`. Verify successful login into `/catalog`.
  5. Navigate to "My Orders" (`/orders`) to load private customer orders.
  6. Click "Logout" in the navbar.
  7. Verify redirection to `/login` and that session cookie `sid` has expired / been deleted.
  8. Click the browser's "Back" button ($\leftarrow$).
- **Specific Expected Results:**
  - **No Username Enumeration (`AC-02`):** Both invalid login attempts (Cases A and B) return **identical** `HTTP 401 Unauthorized` responses with `{ "error": "Invalid email or password" }`. No indicator reveals whether the email exists.
  - **Session Cookie Security (`AC-01`):** Cookie `sid` is tagged with `HttpOnly` and `SameSite=Lax`.
  - **Logout Invalidation (`AC-04`):** Logout triggers `POST /api/auth/logout`. Server deletes session record from database and sets expired cookie header.
  - **Back-Button Protection:** Clicking "Back" after logout does **not** allow viewing cached order data or performing authenticated actions. Any API call initiated triggers `HTTP 401 Unauthorized`, and the UI forces redirection back to `/login`.

#### A.3.4 Execution Sequence & Independence Note for UAT Team
- **Recommended Execution Order:** `UAT-05` (Auth) $\rightarrow$ `UAT-01` (Order Placement) $\rightarrow$ `UAT-03` (Isolation) $\rightarrow$ `UAT-04` (Acceptance) $\rightarrow$ `UAT-02` (Boundaries).
- **Independence:** `UAT-01`, `UAT-02`, and `UAT-05` are independent. `UAT-03` and `UAT-04` reuse the order created in `UAT-01`.
- **Reset Procedure:** In case of test perturbation, execute the safe reset procedure documented in `docs/lab6/handoff.md`.

### A.4 Safe Handoff Package 🟡 (L6-03)

Full handoff instructions are maintained in `docs/lab6/handoff.md`.

- **Live URL & Verified Baseline:** `https://s3c35c9bd-4d7hbszvwq-as.a.run.app` (`GET /api/version` → `e48e549df7afce0e64e42ab61fab44f9fbf67876`; Sprint 1 tag `v0.1.0-sprint1` / `b011f66`).
- **Safe Test Accounts (Labels & Roles Only — Zero Secrets in Git/PDF):**

| Account Label | Role | Email | Intended Usage |
|---|---|---|---|
| `customer1` | `CUSTOMER` | `customer1@example.com` | Primary journey (`UAT-01`), boundaries (`UAT-02`), ownership target (`UAT-03`, `UAT-04`), auth (`UAT-05`). |
| `customer2` | `CUSTOMER` | `customer2@example.com` | Cross-customer isolation (`404`) and operator-route denial (`403`) in `UAT-03`. |
| `operator1` | `OPERATOR` | `operator1@example.com` | Incoming queue, acceptance (`UAT-04`), duplicate-accept `409`, operator-cannot-order `403` (`UAT-03`). |

  *(Passwords delivered privately to T2 via the direct course handoff channel: `⬜ TODO(human)` confirm private delivery in L6-04.)*

- **Data Setup & Reset/Cleanup:**
  - `server/prisma/seed.ts` idempotently seeds 5 demo accounts and 8 products (including `id: 7` Metal Ballpoint Pen Set at `stockQuantity: 0` and `id: 8` Vintage Canvas Tote Bag with `isActive: false`, omitted from `/api/products`).
  - Live catalog verified via `EV-A-03` (`docs/lab6/evidence/EV-A-03_L6-03_handoff-catalog-check.txt`).
  - **Reset procedure:** Product Team T1 re-runs `gcloud run jobs execute s3c35c9bd-migrate --region=asia-southeast1 --project=cpe-se-course-2026 --wait` (resets stock & account active flags idempotently; Sprint 1 orders are immutable, so UAT-03/04 use the `Order ID` created in UAT-01).
  - **Reviewer verification (`@ShrekIsLife1`):** `⬜ TODO(human): Ba to verify login with each account label and run/verify the reset procedure once.`
- **Recommended Execution Sequence:** `UAT-05` → `UAT-01` → `UAT-03` → `UAT-04` → `UAT-02` (always click **Logout** or use Incognito when switching roles).
- **Contact & Freeze Rule:** T1 (`@ClemDelGh`, `@ShrekIsLife1`) responds within 2h (UTC+7); defects filed in `ShrekIsLife1/AttalHaterAccount` with label `uat-defect` + chat notice; T1 notifies T2 before any deployment.

### A.5 Handoff Exchange & Readiness Confirmation ⬜ (L6-04)
*Pending L6-04 (Gate G1).*

---

## Part B — Independent Execution of Partner's Sprint 1 (UAT Team: T1) ✅

- **Partner Product:** MoneyLogger — Personal Money and Expense Logging System (`https://github.com/Matos07/group_project_ari_mathys`)
- **Partner Product Team (T2):** Ari (`69540460006`) & Mathys (`69540460017`)
- **Independent UAT Team (T1):** Clément Delrieu (`69540460016`, `@ClemDelGh`) & Baptiste Carré (`69540460014`, `@ShrekIsLife1`)
- **Tested Release Baseline:** `v0.1.0-sprint1` (`5398affee8fdbd47302f97ea2fbed41198aaf1dd` on `main`)
- **Deployed Cloud Run Revision:** `sc3de6abc-00006-c8g`
- **Tested URL:** `https://sc3de6abc-4d7hbszvwq-as.a.run.app/overview`

### B.1 Execution Log — Part 1: Normal Journey & Boundary Cases ✅ (L6-05)

> Executed on `https://sc3de6abc-4d7hbszvwq-as.a.run.app` (`v0.1.0-sprint1` / `5398aff` / Cloud Run revision `sc3de6abc-00006-c8g`) using `demo.user1@example.test`.

| Case ID | Category | Tester(s) (Team) | Date / Time (UTC+7) | Tested Version / Revision | Inputs Actually Used | Actual Result (Observed) | Outcome | Evidence ID |
|---|---|---|---|---|---|---|---|---|
| **UAT-01** | Normal Domain Journey | Cl & Ba (T1) | 2026-11-30 15:16 +07 | `5398aff` / `sc3de6abc-00006-c8g` | `user1` (`demo.user1@example.test`): Opening Balance `50000.00` THB; Receipt `30000.00` THB (`Salary`); Payment `1200.00` THB (`Credit Card` -> `Dining 800`, `Groceries 400`); Repayment `700.00` THB (`Main Bank` -> `Credit Card`) | All 4 transactions succeeded. Observed `Main Bank Account` = `฿79,300.00`, `Credit Card` = `฿500.00`; Summary: `incomeFormatted` = `฿30,000.00`, `expenseFormatted` = `฿1,200.00`, `netFormatted` = `฿28,800.00` (opening balance and card repayment excluded from income/expense). | **PASS** | `EV-B-01` (`EV-B-01_UAT-01_normal-journey.txt`) |
| **UAT-02 (A: Overdraft)** | Business Rule / Boundary | Cl & Ba (T1) | 2026-11-30 15:16 +07 | `5398aff` / `sc3de6abc-00006-c8g` | `user1`: `POST /api/transactions/payment` `100000.00` THB (`10000000` satang) from `Main Bank Account` -> `Dining` | Rejected with `HTTP 422`, code `OVERDRAFT_DISALLOWED`: `"Cash account balance cannot become negative"`. Transaction count remained `4` and `Main Bank Account` remained `฿79,300.00`. | **PASS** | `EV-B-02` (`EV-B-02_UAT-02_boundaries.txt`) |
| **UAT-02 (B: Repayment Cap)** | Business Rule / Boundary | Cl & Ba (T1) | 2026-11-30 15:16 +07 | `5398aff` / `sc3de6abc-00006-c8g` | `user1`: `POST /api/transactions/payment` `600.00` THB (`60000` satang) from `Main Bank Account` -> `Credit Card` (debt `500.00`) | Rejected with `HTTP 422`, code `REPAYMENT_EXCEEDS_DEBT`: `"Repayment amount exceeds outstanding debt"`. Transaction count remained `4` and `Credit Card` debt remained `฿500.00`. | **PASS** | `EV-B-02` (`EV-B-02_UAT-02_boundaries.txt`) |
| **UAT-02 (C: Allocation Mismatch)** | Business Rule / Boundary | Cl & Ba (T1) | 2026-11-30 15:16 +07 | `5398aff` / `sc3de6abc-00006-c8g` | `user1`: `POST /api/transactions/payment` Total `100.00` THB (`10000` satang), `Dining = 80.00` THB (`8000` satang) | Rejected with `HTTP 422`, code `ALLOCATION_SUM_MISMATCH`: `"Sum of allocation lines (8000) does not equal transaction total (10000)"`. Transaction count remained `4`. | **PASS** | `EV-B-02` (`EV-B-02_UAT-02_boundaries.txt`) |
| **UAT-02 (D: Future Date)** | Business Rule / Boundary | Cl & Ba (T1) | 2026-11-30 15:16 +07 | `5398aff` / `sc3de6abc-00006-c8g` | `user1`: `POST /api/transactions/payment` Total `100.00` THB, `Dining = 100.00`, `transactionDate = 2026-12-01` | Rejected with `HTTP 422`, code `FUTURE_DATE_DISALLOWED`: `"Transaction date cannot be in the future"`. Transaction count remained `4`; `Main Bank Account` = `฿79,300.00`, `Credit Card` = `฿500.00`. | **PASS** | `EV-B-02` (`EV-B-02_UAT-02_boundaries.txt`) |

### B.2 Execution Log — Part 2: Access, Ownership, State & Admin Cases ✅ (L6-06)

> Executed on `https://sc3de6abc-4d7hbszvwq-as.a.run.app` (`v0.1.0-sprint1` / `5398aff` / Cloud Run revision `sc3de6abc-00006-c8g`) by Baptiste Carré (`@ShrekIsLife1`) & Clément Delrieu (`@ClemDelGh`).

| Case ID | Category | Tester(s) (Team) | Date / Time (UTC+7) | Tested Version / Revision | Inputs Actually Used | Actual Result (Observed) | Outcome | Evidence ID |
|---|---|---|---|---|---|---|---|---|
| **UAT-03 (Part 1: Cross-Tenant)** | Forbidden Role / Ownership | Ba & Cl (T1) | 2026-11-30 15:54 +07 | `5398aff` / `sc3de6abc-00006-c8g` | `user2` (`demo.user2@example.test`): `GET /api/transactions/cmx2zuvhk0005s601n7frskc4` (user1's Opening Balance transaction ID) | Rejected with `HTTP 404`, code `TRANSACTION_NOT_FOUND`: `"Transaction not found"`. No financial data, amounts, or descriptions of user1 disclosed. Calling `GET /api/accounts` returned only user2's 10 default accounts with 0.00 THB balances. | **PASS** | `EV-B-03` (`EV-B-03_UAT-03_isolation.txt`) |
| **UAT-03 (Part 2: Admin Financial Denial)** | Forbidden Role / Ownership | Ba & Cl (T1) | 2026-11-30 15:54 +07 | `5398aff` / `sc3de6abc-00006-c8g` | `admin1` (`demo.admin@example.test`): `GET /api/accounts` and `GET /api/transactions` | Both financial endpoints rejected with `HTTP 403 Forbidden`, code `FORBIDDEN`: `"Access denied: insufficient permissions"` (enforcing BR-16: Admin holds no financial accounts). Zero ledger or balance data accessible to administrator. | **PASS** | `EV-B-03` (`EV-B-03_UAT-03_isolation.txt`) |
| **UAT-03 (Part 3: Unauthenticated)** | Forbidden Role / Ownership | Ba & Cl (T1) | 2026-11-30 15:54 +07 | `5398aff` / `sc3de6abc-00006-c8g` | Unauthenticated client (no cookie): `GET /api/accounts` and `GET /api/transactions` | Both rejected with `HTTP 401 Unauthorized`, code `UNAUTHENTICATED`: `"Authentication required"`. Zero data leaked. | **PASS** | `EV-B-03` (`EV-B-03_UAT-03_isolation.txt`) |
| **UAT-04** | State / History / Persistence | Ba & Cl (T1) | 2026-11-30 15:58 +07 | `5398aff` / `sc3de6abc-00006-c8g` | `user1`: 1) Query `/api/transactions`, `/api/accounts`, `/api/summary/income-expense`; 2) Logout (`POST /api/auth/logout`); 3) Verify old session cookie rejected (`HTTP 401`); 4) Re-login as `user1`; 5) Re-query all 3 endpoints | All 4 recorded transactions retrieved in exact reverse chronological order with line memos and split allocations intact. Main Bank (`฿79,300.00`), Credit Card debt (`฿500.00`), Income (`฿30,000.00`), Expense (`฿1,200.00`), and Net (`฿28,800.00`) matched 100% before and after re-login (`Transactions match: True`, `Accounts match: True`, `Summary match: True`). Ledger durability on Cloud SQL verified with zero drift. | **PASS** | `EV-B-04` (`EV-B-04_UAT-04_persistence.txt`) |
| **UAT-05 (Part 1: Error Obscurity)** | Auth & Account Lifecycle | Ba & Cl (T1) | 2026-11-30 15:59 +07 | `5398aff` / `sc3de6abc-00006-c8g` | `POST /api/auth/login` with non-existent email (`nonexistent.user@example.test`) vs existing email with wrong password (`demo.user1@example.test` + `WrongPassword123!`) | Both rejected with identical `HTTP 401 Unauthorized` and exact same body: `{"error":{"code":"INVALID_CREDENTIALS","message":"Invalid email or password"}}`. Enforces BR-21 (zero account enumeration). | **PASS** | `EV-B-05` (`EV-B-05_UAT-05_admin-deactivation.txt`) |
| **UAT-05 (Part 2: Session Revocation)** | Auth & Account Lifecycle | Ba & Cl (T1) | 2026-11-30 15:59 +07 | `5398aff` / `sc3de6abc-00006-c8g` | `user1`: Authenticate (`GET /api/auth/me` -> 200), call `POST /api/auth/logout` -> 200, replay terminated `sid` on `GET /api/auth/me` | Terminated session immediately rejected with `HTTP 401 UNAUTHENTICATED`. Server-side session deletion in DB confirmed (FR-02). | **PASS** | `EV-B-05` (`EV-B-05_UAT-05_admin-deactivation.txt`) |
| **UAT-05 (Part 3: Admin Deactivation & Restore)** | Auth & Account Lifecycle | Ba & Cl (T1) | 2026-11-30 15:59 +07 | `5398aff` / `sc3de6abc-00006-c8g` | `admin1`: 1) `PATCH /api/admin/users/<user2_id>/status` with `{"isActive": false}` (HTTP 200); 2) `user2` attempts login with valid password; 3) `admin1` re-enables `user2` with `{"isActive": true}` (HTTP 200); 4) `user2` logs in again | Deactivated user login rejected with `HTTP 401 INVALID_CREDENTIALS` (BR-17, BR-21). Re-activated user logged in successfully (`HTTP 200 OK`). Safe test preconditions fully restored. | **PASS** | `EV-B-05` (`EV-B-05_UAT-05_admin-deactivation.txt`) |

---

## Part C — Defect Reporting and Triage ✅

### C.1 Outgoing Defect Reports (T1 → T2) ✅ (L6-07)

**Summary:** While all 5 baseline UAT suite scenarios (`UAT-01` through `UAT-05`) passed (`EV-B-01`–`EV-B-05`), follow-up exploratory & contract-compliance testing against MoneyLogger's Sprint 1 SRS/contracts (`v0.1.0-sprint1` / `5398aff` / Cloud Run revision `sc3de6abc-00006-c8g`) uncovered **4 Minor defects** violating specified Sprint 1 input validation, error-state (`NFR-10`), and date-rule (`BR-09`) requirements. All 4 defects were reproduced twice independently on `2026-12-04 (UTC+7)` (`EV-C-01`) and filed individually on the partner repository (`Matos07/group_project_ari_mathys`) with label `uat-defect`.

#### Outgoing Defect Table (All Marked Defect Against Specified Behavior)

| Local Defect ID | Partner GitHub Issue | Reporter (T1) | Tested Version | Linked Req / Spec | Classification & Severity (Justification) | Reproduction Summary & Expected vs. Actual Result | Partner Status | Evidence |
|---|---|---|---|---|---|---|---|---|
| **UAT-DEF-01** | `Matos07/group_project_ari_mathys#73` | Ba & Cl (T1) | `5398aff` / `sc3de6abc-00006-c8g` | `BR-09`, `F-04`, `F-05`, `F-06`, `F-07` | **Defect against specified behavior** · **Minor** (interactive date pickers limit normal users, but API callers can bypass `BR-09` calendar integrity) | **Steps:** `POST /api/transactions/payment` (`user2` Wallet) with `"transactionDate": "2026-02-30"`, and `GET /api/summary/income-expense?fromDate=2026-02-30` (`user1`). **Expected:** `400 INVALID_DATE`. **Actual:** Payment skipped date validation and returned `422 OVERDRAFT_DISALLOWED`; Summary returned `200 OK` (JS `Date.parse("2026-02-30")` overflows to March 2). | Open (pending T2 triage `L6-08`) | `EV-C-01` (`EV-C-01_outgoing-defects-repro.txt`) |
| **UAT-DEF-02** | `Matos07/group_project_ari_mathys#74` | Ba & Cl (T1) | `5398aff` / `sc3de6abc-00006-c8g` | `F-05`, `F-06`, `D-15`, `NFR-08` | **Defect against specified behavior** · **Minor** (`NFR-08` masks stack trace & DB stays clean, but returns unhandled `500` instead of `400` on malformed API input) | **Steps:** Call `POST /api/transactions/payment` and `POST /api/transactions/receipt` with `"allocations": [null]`. **Expected:** `400 INVALID_INPUT`. **Actual:** Unhandled `TypeError` in `transactions.ts` (`a.targetAccountId`), returning `HTTP 500 INTERNAL_SERVER_ERROR`. | Open (pending T2 triage `L6-08`) | `EV-C-01` (`EV-C-01_outgoing-defects-repro.txt`) |
| **UAT-DEF-03** | `Matos07/group_project_ari_mathys#75` | Ba & Cl (T1) | `5398aff` / `sc3de6abc-00006-c8g` | `NFR-10`, `F-07` (`FR-22`) | **Defect against specified behavior** · **Minor** (valid ranges work and DB is unharmed, but inverted date filters silently leave stale totals on screen with no error alert) | **Steps:** On `/overview`, filter Period Summary with `From Date = 2026-12-10`, `To Date = 2026-12-01`. **Expected:** Visible UI validation/error banner matching `400 INVALID_DATE_RANGE`. **Actual:** API returns `HTTP 400 INVALID_DATE_RANGE`, but `fetchSummary()` (`overviewHtml.ts:956`) executes `if (!res.ok) return;` and shows zero error feedback. | Open (pending T2 triage `L6-08`) | `EV-C-01` (`EV-C-01_outgoing-defects-repro.txt`) |
| **UAT-DEF-04** | `Matos07/group_project_ari_mathys#76` | Ba & Cl (T1) | `5398aff` / `sc3de6abc-00006-c8g` | `BR-09`, `F-04` (`FR-11`) | **Defect against specified behavior** · **Minor** (`UAT-01` uses today and `BR-12` limits to 1 per account, but future-dated opening balances are not rejected) | **Steps:** Inspect `/overview` `openOpeningBalanceModal()` (no `max = today`), and call `POST /api/transactions/opening-balance` with `"date": "2099-01-01"` on `user1` Bank Account (or any uninitialized account locally). **Expected:** `422 FUTURE_DATE_DISALLOWED`. **Actual:** Route omits `dateStr > today` check (returned `OPENING_BALANCE_EXISTS` on initialized Bank; returns `201 Created` on uninitialized account). | Open (pending T2 triage `L6-08`) | `EV-C-01` (`EV-C-01_outgoing-defects-repro.txt`) |

#### Baseline Suite Execution Summary (`UAT-01`–`UAT-05`)

| Case ID | Category | Outcome | Evidence |
|---|---|---|---|
| **UAT-01** | Normal Domain Journey | ✅ **PASS** | `EV-B-01` — Main Bank `฿79,300.00`, Credit Card `฿500.00`, Income `฿30,000.00`, Expense `฿1,200.00`, Net `฿28,800.00` |
| **UAT-02 A–D** | Business Rule / Boundary | ✅ **PASS** | `EV-B-02` — All 4 rule rejections returned `HTTP 422`; balances unchanged |
| **UAT-03** | Forbidden Role / Ownership | ✅ **PASS** | `EV-B-03` — 404/403/401 respectively, zero data leaked |
| **UAT-04** | State / History / Persistence | ✅ **PASS** | `EV-B-04` — Full match before/after re-login; Cloud SQL durability confirmed |
| **UAT-05** | Auth & Account Lifecycle | ✅ **PASS** | `EV-B-05` — Uniform 401, session revocation, account deactivation/restore cycle |

**Gate G2 notification sent to T2 (Ari & Mathys):** `⬜ TODO(human): Ba/Cl to send Gate G2 notice linking Issues #73–#76 in the shared course channel and paste screenshot here`

### C.2 Received Findings Triage (on UniMerch) ✅ (L6-08)

On `2026-12-04`, Team 2 (`Ari` / `@ciiraak` & `Mathys`) completed independent execution of UniMerch's 5 UAT cases (`UAT-01`–`UAT-05` all `PASS` on `548ff0e` / Rev 1) and opened **4 exploratory Minor defect issues** (`#83`–`#86`) on `ShrekIsLife1/AttalHaterAccount`. Each report was reproduced independently (`EV-C-02`), classified against the Sprint 1 contracts, labeled (`uat-defect`, `triage`, `regression`), replied to on GitHub, and assigned alternating RED/GREEN sub-issues (`#87`–`#90`).

| Issue ID | Reporter | Linked Case / Req | Classification | Severity | Reason Tied to Sprint 1 Contract & Reproduction Evidence | Owner | Fix Status & Disposition |
|---|---|---|---|---|---|---|---|
| **#83 (`UAT-DEF-01`)** | Ari (`@ciiraak`, T2) | `F-03` (Place Order UI) | **Accepted Defect** | **Minor** | `F-03` Section 4 specifies an Order Confirmation view after `201`. In `client/src/components/Checkout.tsx:46-50` + `client/src/App.tsx:116-119`, `onOrderCreated` immediately sets `activeTab = "my-orders"`, unmounting `<Checkout />` so `data-testid="order-confirmation-banner"` is never displayed (`EV-C-02`). | Cl (`@ClemDelGh`) | Accepted — Fixing via `#87` (`L6-09.1 / L6-10.1`, branch `fix/83-checkout-confirmation`) |
| **#84 (`UAT-DEF-02`)** | Ari (`@ciiraak`, T2) | `F-04` (`GET /api/orders/:id`), `F-05` (`PATCH /api/operator/orders/:id/accept`), `NFR-08` | **Accepted Defect** | **Minor** | `orders.ts:143-146` and `operatorOrders.ts:51-54` only check `isNaN(Number(id))`. Supertest reproduction (`EV-C-02`) showed `/api/orders/1.5` silently truncated to `#1` (`200 OK`, and `PATCH` accepted `#1`!), `0`/`-1` returned `404`, and `1e30`/`Infinity` returned `500` with raw Prisma stack text instead of `400 Invalid order ID`. | Ba (`@ShrekIsLife1`) | Accepted — Fixing via `#88` (`L6-09.2 / L6-10.2`, branch `fix/84-integer-order-id`) |
| **#85 (`UAT-DEF-03`)** | Ari (`@ciiraak`, T2) | `F-02`, `F-03`, `BR-06` | **Accepted Defect** | **Minor** | `Catalog.tsx:49-54`, `App.tsx:33-59`, and `Checkout.tsx:144` clamp cart quantities to `10` ignoring `product.stockQuantity` (`EV-C-02`). Server `POST /api/orders` rejects oversell atomically (`400`), but UI boundary differs from contract/attribute `max={Math.min(10, stock)}`. | Cl (`@ClemDelGh`) | Accepted — Fixing via `#89` (`L6-09.3 / L6-10.3`, branch `fix/85-cart-stock-clamp`) |
| **#86 (`UAT-DEF-04`)** | Ari (`@ciiraak`, T2) | `F-05`, `BR-01` | **Accepted Defect** | **Minor** | `OperatorOrders.tsx:43-48, 149` formats order totals as `1,500.00 THB` via a local `formatPrice` helper, whereas all customer views (`Catalog`, `Checkout`, `MyOrders`, `OrderDetail`) use shared `formatTHB` (`฿1,500.00`) (`EV-C-02`). | Ba (`@ShrekIsLife1`) | Accepted — Fixing via `#90` (`L6-09.4 / L6-10.4`, branch `fix/86-operator-currency-format`) |

- **Minor-Limitation Candidates:** None — Team 1 elected to fix all 4 Minor defects (`#83`–`#86`) cleanly via `L6-09`–`L6-11` for Team 2 retest rather than requesting limitation waivers.
- **Controlled Defect Exercise (`L6-14` / `#69`):** **Not applicable** — 4 legitimate Sprint 1 defects were received from Team 2 and accepted for TDD remediation.
- **Reviewer Check (`@ClemDelGh`):** Verified — all 4 received findings (`#83`–`#86`) were accepted as Minor Sprint 1 defects (`EV-C-02`); zero failing requirements were dismissed.

---

## Part D — Resolution, RED/GREEN, Redeploy, Retest & Decision ⬜

### D.1 Accepted-Defect Chain (L6-09, L6-10, L6-11) 🟡
All 4 accepted Minor defects (`#83`–`#86`) completed TDD RED→GREEN remediation with full client/server regression suites and builds passing (`EV-D-01`–`EV-D-04`):

| Defect / Sub-Issue | Owner / Reviewer | Branch & PR | RED Commit & Test | GREEN Fix & Regression Verification | Evidence |
|---|---|---|---|---|---|
| **#83 (`UAT-DEF-01`)** / `#87` | Cl (`@ClemDelGh`) / Ba (`@ShrekIsLife1`) | `fix/83-checkout-confirmation` · PR #94 | `0263d29` — `WorkflowE2E.test.tsx` (`order-confirmation-banner` unreachable) | Removed `onOrderCreated` tab switch in `client/src/App.tsx` so `<Checkout />` stays mounted and renders `checkout-success-view` + `order-confirmation-banner`. Client `7/7` (`28 passed \| 2 todo`), Server `17/17` (`89 passed \| 1 todo`), both builds exit `0`. | `EV-D-03` |
| **#84 (`UAT-DEF-02`)** / `#88` | Ba (`@ShrekIsLife1`) / Cl (`@ClemDelGh`) | `fix/84-integer-order-id` · PR #92 (merged) | `64c5b7f` — `order-id-validation.api.test.ts` (`1.5`, `1e30`, `0`, `-1`) | Added strict `parsePositiveIntId` in `server/src/domain/parseId.ts` and applied in `orders.ts` & `operatorOrders.ts` (`400 Invalid order ID`). Full server & client suites + builds pass. | `EV-D-01` |
| **#85 (`UAT-DEF-03`)** / `#89` | Cl (`@ClemDelGh`) / Ba (`@ShrekIsLife1`) | `fix/85-cart-stock-clamp` · PR #95 | `35aecf7` — `Catalog.test.tsx` & `Checkout.test.tsx` (stock clamp ignored) | Clamped quantity selectors, cart helpers, and Checkout `+` button to `Math.min(10, product.stockQuantity)` across `Catalog.tsx`, `App.tsx`, `Checkout.tsx`. Client `7/7` (`29 passed \| 2 todo`), `tsc && vite build` exit `0`. | `EV-D-04` |
| **#86 (`UAT-DEF-04`)** / `#90` | Ba (`@ShrekIsLife1`) / Cl (`@ClemDelGh`) | `fix/86-operator-currency-format` · PR #93 (merged) | `061bbaa` — `OperatorOrders.test.tsx` (`1,500.00 THB` vs `฿1,500.00`) | Replaced local `formatPrice` with shared `formatTHB` in `client/src/components/OperatorOrders.tsx`. Client `7/7` (`27 passed \| 2 todo`), Server `16/16` (`87 passed \| 1 todo`), both builds exit `0`. | `EV-D-02` |

- **Controlled Defect Exercise (`L6-14` / `#69`):** **Not applicable** — 4 legitimate Sprint 1 defects (`#83`–`#86`) were received and fixed.
- **Release & Redeploy (`L6-11` / `#66`):** Release PR #99 (`lab6-staging` → `main`) merged (`e4749bb`). Workflow `Deploy demo` passed `test / test-and-docker` (`ci-docker.yml`), while the `deploy` step (`Verify image, migrate and deploy`) failed because Cloud SQL is paused (`GET /api/ready` returned `503 Service Unavailable`; `GET /api/version` remains `548ff0e`). Documented in *Known Limitations*.

### D.2 Independent Retest of Partner's Corrections ✅ (L6-12)
- **Tested Target:** MoneyLogger (`https://sc3de6abc-4d7hbszvwq-as.a.run.app` · `Matos07/group_project_ari_mathys` `main` @ `d26a146` via PR #83 & PR #86) on `2026-12-08 19:02 +07:00` by Cl (`@ClemDelGh`).
- **Live Cloud Run Probes (`EV-D-05`):**
  - `GET /api/health` returned `200 {"status":"ok"}`.
  - `GET /overview` returned `200 OK` (71,075 bytes) and confirmed **#75** (`#summaryError` alert rendered on `!res.ok` inside `fetchSummary()`) and **#76** (`dateInput.max = today` inside `openOpeningBalanceModal()`).
  - `POST /api/auth/login` returned `500 INTERNAL_SERVER_ERROR` because T2's Cloud SQL instance was paused post-Sprint 1 for Lab 5 cost control; therefore **#73**, **#74**, and **#76** backend fixes were verified via T2's merged regression PRs (**#78**, **#80**, **#81**, all closed and merged to `main` via PR #83/#86).

| Partner Issue | Retest Method | Observed Result | Status | Evidence |
|---|---|---|---|---|
| **#73 (`UAT-DEF-01`)** | PR #78 (`fix/73-valid-calendar-date`) merged to `main` + Issue closed | Non-existent calendar dates rejected cleanly (`400`) | **PASS** *(PR/merged; DB paused live)* | `EV-D-05` |
| **#74 (`UAT-DEF-02`)** | PR #80 (`fix/74-null-allocation-400`) merged to `main` + Issue closed | Null allocation entry returns `400` instead of `500` | **PASS** *(PR/merged; DB paused live)* | `EV-D-05` |
| **#75 (`UAT-DEF-03`)** | Live `GET /overview` + PR #79 (`fix/75-summary-date-range-error`) | `#summaryError` banner renders API error message on `!res.ok` | **PASS** *(Live UI verified)* | `EV-D-05` |
| **#76 (`UAT-DEF-04`)** | Live `GET /overview` + PR #81 (`fix/76-opening-balance-future-date`) | `dateInput.max = today` live + backend date check merged | **PASS** *(Live UI + PR verified)* | `EV-D-05` |

### D.3 Final UAT Acceptance Decision (on Partner's Money Logger) ✅ (L6-13)
- **Decision:** **Accepted**
- **Product & Version Evaluated:** MoneyLogger (`https://sc3de6abc-4d7hbszvwq-as.a.run.app`), Sprint 1 release (`v0.1.0-sprint1` / `5398aff` / `sc3de6abc-00006-c8g` for full baseline suite `UAT-01`–`UAT-05`, plus `main` @ `d26a146` for defect remediations `#73`–`#76`).
- **UAT Team Sign-Off:** Clément Delrieu (`69540460016`, `@ClemDelGh`) & Baptiste Carré (`69540460014`, `@ShrekIsLife1`) — `2026-12-08 (UTC+7)`.
- **Rationale & Evidence References:**
  1. All 5 baseline Sprint 1 UAT cases (`UAT-01`–`UAT-05`, covering `F-01`–`F-07`, `SR-01`, `SR-02`) passed 100% on live Cloud Run (`EV-B-01`–`EV-B-05`).
  2. All 4 exploratory Minor defects (`#73`–`#76`) were accepted by T2, fixed with regression PRs (`#78`–`#81`), merged to `main` (`#83`, `#86`), and verified via live Cloud Run `/overview` (`#75`, `#76`) and merged PRs (`EV-D-05`).
  3. Zero Critical or Major defects remain open.
- **Gate G4 notification sent to T2 (Ari & Mathys):** `⬜ TODO(human): Send message below to T2 and paste screenshot here`
  > "👋 Gate G4 — T1 (Cl & Ba) official UAT decision for MoneyLogger Sprint 1 (`main` @ `d26a146`): **Accepted**. All baseline UAT-01..05 cases passed (`EV-B-01`–`EV-B-05`) and all 4 Minor defects (`#73`–`#76`) are resolved and merged (`EV-D-05`). Congratulations!"

---

## Contribution Table 🟡 (Updated per Issue)

| Issue | Title | Author | Reviewer | Pair Work / Notes |
|---|---|---|---|---|
| L6-01 (#56) | Freeze Sprint 1 baseline, version table and scope | Cl (`@ClemDelGh`) | Ba (`@ShrekIsLife1`) | Baseline probes & `PDF_DRAFT.md` initialized; Ba verifies external reachability & reviews PR. |
| L6-02 (#57) | Write UAT case suite | Ba (`@ShrekIsLife1`) | Cl (`@ClemDelGh`) | Authored full 5-case UAT suite (`UAT-01`..`05`) in `docs/lab6/uat-cases.md` and Section A.3 with explicit arithmetic, negative invariants, boundary conditions, and contract excerpts. Cl conducts dry-run review. |
| L6-03 (#58) | Safe handoff package | Cl (`@ClemDelGh`) | Ba (`@ShrekIsLife1`) | Authored `docs/lab6/handoff.md` and Section A.4 (safe account labels, seeded catalog table, Cloud Run seed/reset procedure, session hygiene, contact/freeze rules) + live catalog check (`EV-A-03`). Ba verifies account logins & reset procedure. |
| L6-04 (#59) | Handoff exchange (G1) | Ba (`@ShrekIsLife1`) | Cl (`@ClemDelGh`) | Mutual exchange of Sprint 1 packages, deployed URLs, test credentials, and agreed schedule (Gate G1) documented in `docs/lab6/L6-04-handoff-exchange.md`. |
| L6-05 (#60) | UAT execution part 1 (Money Logger) | Cl (`@ClemDelGh`) | Ba (`@ShrekIsLife1`) | Executed `UAT-01` and `UAT-02` (Tests A–D) against MoneyLogger `sc3de6abc-00006-c8g`; all 5 checks passed (`EV-B-01`, `EV-B-02`). Ba spot-checks & reviews PR. |
| L6-06 (#61) | UAT execution part 2 (Money Logger) | Ba (`@ShrekIsLife1`) | Cl (`@ClemDelGh`) | Executed `UAT-03` (cross-user isolation, admin financial denial, unauthenticated rejection), `UAT-04` (ledger history, allocation details, reload and session re-login persistence), and `UAT-05` (error obscurity, logout invalidation, admin account deactivation and restore) against MoneyLogger `sc3de6abc-00006-c8g`. Captured evidence `EV-B-03`, `EV-B-04`, `EV-B-05`. All cases passed. Cl spot-checks & reviews PR. |
| L6-07 (#62) | Outgoing defect reports | Cl (`@ClemDelGh`) & Ba (`@ShrekIsLife1`) | Ba & Cl | Baseline UAT-01..05 PASS; exploratory contract-compliance testing uncovered 4 Minor Sprint 1 defects (`UAT-DEF-01`..`04`), verified twice live (`EV-C-01`) and filed on `Matos07/group_project_ari_mathys` (`#73`–`#76`, label `uat-defect`). |
| L6-08 (#63) | Triage of received findings | Ba (`@ShrekIsLife1`) | Cl (`@ClemDelGh`) | Independently reproduced all 4 received findings (`#83`–`#86`) in `EV-C-02` (discovering `1.5` truncation & `1e30` Prisma `500` on `#84`); classified all 4 as Accepted Minor Defects, added labels & replies on Issues `#83`–`#86`, created alternating `L6-09`/`L6-10` issues `#87`–`#90`, and updated Part C.2 (`PDF_DRAFT.md`). |
| L6-09 (#64) | RED reproducing test | Cl (`#83`, `#85`) & Ba (`#84`, `#86`) | Ba / Cl | Alternating failing TDD tests committed first (`0263d29`, `64c5b7f`, `35aecf7`, `061bbaa`) across `EV-D-01`–`EV-D-04`. |
| L6-10 (#65) | GREEN fix + regression + PR | Cl (`#83`, `#85`) & Ba (`#84`, `#86`) | Ba / Cl | GREEN fixes + full client/server regression suites & builds passing via PR #92 (`#84`), PR #93 (`#86`), PR #94 (`#83`), PR #95 (`#85`); Part D.1 updated. |
| L6-11 (#66) | Release to main, deploy, smoke checks | Cl (`@ClemDelGh`) | — | Merged release PR #99 (`lab6-staging` → `main` @ `e4749bb`); `test-and-docker` CI passed; live deploy step blocked by paused Cloud SQL (`503` on `/api/ready`). |
| L6-12 (#67) | Independent retest of partner corrections | Cl (`@ClemDelGh`) | Ba (`@ShrekIsLife1`) | Verified live Cloud Run `/api/health`, `/overview` (`#75`, `#76` UI fixes), and merged partner regression PRs `#78`–`#81` (`#73`–`#76`) on `main` (`EV-D-05`). |
| L6-13 (#68) | Final UAT acceptance decision | Cl (`@ClemDelGh`) & Ba (`@ShrekIsLife1`) | Ba / Cl | Issued **Accepted** decision for MoneyLogger Sprint 1 (`PDF_DRAFT.md` Part D.3) with Gate G4 notice template. |
| L6-14 (#69) | Controlled defect exercise (conditional) | Ba | Cl | Not applicable (4 legitimate Sprint 1 defects received and resolved). |
| L6-15 (#70) | Contributions, AI use, limitations, final PDF | Cl (`@ClemDelGh`) | — | Assembled final Lab 6 PDF (`docs/lab6/lab6_sec1_AttalHaterAccount.pdf`) following Lab 5 Deliverable 2 visual template, with evidence screenshots. |

---

## AI-Use Declaration 🟡 (Updated per Issue)

| Issue | Tool | Task | Human Verification |
|---|---|---|---|
| L6-01 (#56) | Antigravity | Created Lab 6 GitHub issues/labels/Kanban items, captured live `/api/version` & `/api/ready` probes (`EV-A-01`), initialized `docs/lab6/PDF_DRAFT.md` Front Page, Version Table, and Part A scope/baseline. | Cl & Ba verify Cloud Run revision name, external URL reachability, and browser screenshot (`EV-A-02`). |
| L6-02 (#57) | Antigravity | Formatted executable UAT cases (`UAT-01` through `UAT-05`) in `docs/lab6/uat-cases.md`, computed explicit currency arithmetic ($2 \times 590.00 + 1 \times 290.00 = 1,470.00\text{ THB}$), integrated contract excerpts into Appendix A.1. | Ba verifies alignment with deployed seed data; Cl dry-runs scenarios on live app and validates boundary conditions. |
| L6-03 (#58) | Antigravity | Drafted `docs/lab6/handoff.md` and `PDF_DRAFT.md` Section A.4 from `server/prisma/seed.ts` and `deploy/release.sh`, and captured live `/api/products` state (`EV-A-03`). | Cl reviews handoff completeness; Ba verifies account logins and reset procedure on live Cloud Run. |
| L6-05 (#60) | Antigravity | Executed `UAT-01` and `UAT-02` HTTP/API scenarios against MoneyLogger (`sc3de6abc-00006-c8g`), saved evidence (`EV-B-01`, `EV-B-02`), and updated `PDF_DRAFT.md` Part B.1. | Cl & Ba review observed balances, HTTP 422 error codes, and unchanged protected state. |
| L6-06 (#61) | Antigravity | Executed `UAT-03`, `UAT-04`, and `UAT-05` HTTP/API scenarios against MoneyLogger (`sc3de6abc-00006-c8g`), verified cross-user 404 isolation, admin 403 denial, reload/re-login persistence, login obscurity, session termination, and user deactivation/restoration. Captured evidence (`EV-B-03`, `EV-B-04`, `EV-B-05`), updated `PDF_DRAFT.md` Part B.2. | Ba & Cl verify exact response codes, absence of credential leakage, persistence proofs, and safe test account restoration. |
| L6-07 (#62) | Antigravity | Audited MoneyLogger Sprint 1 contracts vs code and executed twice-verified live exploratory API/UI checks, filing 4 `uat-defect` Issues (`#73`–`#76`) on `Matos07/group_project_ari_mathys`, recording `EV-C-01`, and updating `PDF_DRAFT.md` Part C.1. | Ba & Cl verify non-mutating reproduction outputs twice, severity justifications, contract citations, and absence of credentials. |
| L6-08 (#63) | Antigravity | Reproduced incoming UniMerch defects `#83`–`#86` against local PostgreSQL + React source (`EV-C-02`), prepared Issue comments/labels (`#83`–`#86`) and alternating regression issues (`#87`–`#90`), and updated `PDF_DRAFT.md` Part C.2. | Ba & Cl review every classification against Sprint 1 contracts, confirm observed `1.5`/`1e30` Supertest outputs, and verify no failing requirement was dismissed. |
| L6-09 / L6-10 (#64–#65) | Antigravity | Authored RED reproducing tests (`0263d29`, `35aecf7`) and GREEN fixes (`App.tsx`, `Catalog.tsx`, `Checkout.tsx`) for `#83` and `#85`, ran full client/server regression suites & builds, recorded `EV-D-03` & `EV-D-04`, opened PR #94 & PR #95, and updated Part D.1. | Ba reviews PR #94 & PR #95, verifies test outputs & builds, and merges into `lab6-staging`. |
| L6-11 (#66) | Antigravity | Resolved `main` vs `lab6-staging` merge conflict (`c0432f4`), opened release PR #99, verified CI `test-and-docker` pass and `Deploy demo` Cloud SQL pause status (`503` on `/api/ready`). | Cl merged PR #99 and verified live `/api/version` & `/api/ready` status. |
| L6-15 (#70) | Antigravity | Generated evidence screenshots (`docs/lab6/screenshots/`) and assembled final Lab 6 PDF (`docs/lab6/lab6_sec1_AttalHaterAccount.pdf`) matching Deliverable 2 layout. | Cl inspects final PDF pages, checks zero leaked credentials, and submits on LEB2. |

---

## Known Limitations & Unresolved Dependencies 🟡

- **Partner Cloud SQL paused during L6-12 retest (`2026-12-08`):** MoneyLogger's `/api/health` (`200 OK`) and `/overview` (`200 OK`, confirming `#75` and `#76` UI fixes) were live, while `POST /api/auth/login` returned `500 INTERNAL_SERVER_ERROR` due to Cloud SQL cost-control pause post-Lab 6. Backend fixes `#73`, `#74`, `#76` were verified via T2's merged regression PRs `#78`, `#80`, `#81` on `main` (`EV-D-05`).
- **UniMerch Cloud SQL paused during L6-11 redeploy (`2026-12-08`):** Release PR #99 (`lab6-staging` → `main` @ `e4749bb`) passed `test / test-and-docker` CI, while `Deploy demo` failed at `Verify image, migrate and deploy` because Cloud SQL was paused (`GET /api/ready` returned `503 Service Unavailable`).
- **Browser DevTools unavailable (`2026-12-08`):** `chrome_devtools` MCP was unavailable in the workspace session; evidence screenshots in `docs/lab6/screenshots/` are rendered directly from live HTTP probes, GitHub API/git logs, and Vitest/tsc test outputs.

---

## Appendices 🟡

### Appendix A.1 — Sprint 1 Feature Contracts & Excerpts (UniMerch)

#### Contract Excerpt: F-01 Session Authentication & RBAC
- **Endpoints:**
  - `POST /api/auth/login` — Request: `{ "email": "<email>", "password": "<password>" }`. Response (HTTP 200): `{ "user": { "id": 1, "name": "...", "email": "...", "role": "CUSTOMER" | "OPERATOR" } }`. Sets `HttpOnly`, `SameSite=Lax` cookie `sid`. Invalid credentials return generic `HTTP 401 Unauthorized` with `{ "error": "Invalid email or password" }`.
  - `GET /api/auth/me` — Requires cookie `sid`. Returns current user identity (`id`, `name`, `email`, `role`). Missing/expired cookie returns HTTP 401.
  - `POST /api/auth/logout` — Deletes session from DB and expires cookie `sid`.
- **RBAC Rules:** `CUSTOMER` role cannot access `/api/operator/*` (HTTP 403 Forbidden). `OPERATOR` role cannot create customer orders (HTTP 403 Forbidden).

#### Contract Excerpt: F-02 Catalog & Inventory
- **Endpoints:**
  - `GET /api/products` — Returns array of active products (`isActive = true`), ordered by `name ASC`. Fields: `id`, `name`, `description`, `priceMinor` (integer in satang), `stockQuantity`, `isActive`. Inactive items (`isActive = false`) are excluded. Out-of-stock items (`stockQuantity = 0`) are included with `stockQuantity: 0`.

#### Contract Excerpt: F-03 Order Placement & Authoritative Pricing
- **Endpoints:**
  - `POST /api/orders` — Access: `CUSTOMER` only. Request payload: `{ "items": [ { "productId": 1, "quantity": 2 }, ... ] }`.
  - **Server Transaction:**
    - Checks line quantity: $1 \le \text{quantity} \le 10$.
    - Checks stock: `stockQuantity >= quantity`.
    - Computes `unitPriceAtOrder` and line totals on server (client prices ignored).
    - Decrements stock atomically.
    - Creates `Order` with status `PLACED`.
  - Response (HTTP 201 Created): Order entity with snapshot lines and `totalMinor`.
  - Error: If insufficient stock or invalid quantity, transaction aborts, returning `HTTP 400 Bad Request`.

#### Contract Excerpt: F-04 Customer Order History & Ownership
- **Endpoints:**
  - `GET /api/orders` — Returns list of orders placed by authenticated customer, sorted `createdAt DESC`.
  - `GET /api/orders/:id` — Returns order detail if `order.customerId == session.userId`. If order does not exist OR belongs to another customer, returns **`HTTP 404 Not Found`** with `{ "error": "Order not found" }` (zero metadata leakage).

#### Contract Excerpt: F-05 Operator Queue & Acceptance
- **Endpoints:**
  - `GET /api/operator/orders` — Access: `OPERATOR` only. Returns pending orders with status `PLACED`, sorted oldest first (`createdAt ASC`).
  - `PATCH /api/operator/orders/:id/accept` — Transitions order from `PLACED` to `ACCEPTED`, sets `acceptedAt = now()`, stamps `acceptedByOperatorId`. If order is already `ACCEPTED`, returns **`HTTP 409 Conflict`** with `{ "error": "Order is already accepted" }`.
