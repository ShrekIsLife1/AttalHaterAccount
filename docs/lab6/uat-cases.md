# UniMerch Sprint 1 — User Acceptance Testing (UAT) Case Suite

**Document Version:** 1.0.0  
**Target Application:** UniMerch Campus Store (Theme 4 — E-Commerce / Ordering System)  
**Deployed Testing URL:** `https://s3c35c9bd-4d7hbszvwq-as.a.run.app`  
**Assessed Scope:** Sprint 1 Baseline (`F-01` through `F-05`, `AC-01` through `AC-18`)  
**Product Team (Author):** Baptiste Carré (`69540460014`, `@ShrekIsLife1`)  
**Reviewer:** Clément Delrieu (`69540460016`, `@ClemDelGh`)  
**Independent UAT Team (Executors):** Ari (`69540460006`) & Mathys (`69540460017`)  

---

## 1. Case Suite Summary Matrix

| ID | Title | Category | Primary Role | Linked ACs | Dependencies / Sequence |
|---|---|---|---|---|---|
| **UAT-01** | Multi-Item Order Creation & Server Pricing | Normal Domain Journey | `customer1` | `AC-05`, `AC-06`, `AC-11`, `AC-18` | Independent (Can run first on fresh catalog). |
| **UAT-02** | Input Boundaries & Stock Protection | Business Rule / Boundary | `customer1` | `AC-07`, `AC-08`, `AC-09` | Independent (Requires catalog with stock). |
| **UAT-03** | Order Ownership Isolation & Role Segregation | Forbidden Role / Ownership | `customer1`, `customer2` | `AC-03`, `AC-12`, `AC-13`, `AC-17` | Follows `UAT-01` (Uses order created in `UAT-01`). |
| **UAT-04** | State Transition, Re-Accept Guard & Persistence | State / History / Persistence | `customer1`, `operator1` | `AC-10`, `AC-14`, `AC-15`, `AC-16` | Follows `UAT-01` (Accepts the order from `UAT-01`). |
| **UAT-05** | Authentication Boundaries & Session Cleanup | Authentication Lifecycle | Unauthenticated | `AC-01`, `AC-02`, `AC-04` | Completely independent. |

---

## 2. Test Accounts Reference (Labels Only — No Secrets)

| Label | Role | Seeded Email | Intended Usage |
|---|---|---|---|
| `customer1` | `CUSTOMER` | `customer1@example.com` | Primary purchasing journey, cart, order submission, view own orders. |
| `customer2` | `CUSTOMER` | `customer2@example.com` | Boundary verification: attempts to view `customer1`'s order data. |
| `operator1` | `OPERATOR` | `operator1@example.com` | Order fulfillment queue processing, single-step acceptance. |

> [!IMPORTANT]
> Actual passwords must **never** be committed to Git or written in UAT documents. Credentials are provided to the UAT Team privately via the course handoff channel (see `docs/lab6/handoff.md`).

---

## 3. Detailed Executable UAT Cases

### UAT-01: Multi-Item Order Placement with Server Pricing Verification
- **Test ID:** `UAT-01`
- **Category:** Normal Domain Journey
- **Linked Requirement / ACs:** `FR-05`, `FR-06`, `BR-01`, `BR-02`, `BR-03`, `AC-05`, `AC-06`, `AC-11`, `AC-18`
- **Purpose:** Verify that an authenticated customer can browse active products, add multiple distinct items with quantities to the cart, review the calculated server total, submit the order, verify atomic inventory reduction, and see the newly created order in "My Orders" with status `PLACED`.
- **Primary Actor / Role:** `customer1` (`CUSTOMER`)
- **Preconditions:**
  1. Deployed application accessible at `https://s3c35c9bd-4d7hbszvwq-as.a.run.app`.
  2. Database seeded with initial catalog (Hoodie stock $\ge 25$, T-Shirt stock $\ge 50$).
- **Synthetic Inputs:**
  - Product 1: "UniMerch Classic Hoodie" (ID: 1, Unit Price: 590.00 THB = 59,000 satang) — Quantity: `2`
  - Product 2: "UniMerch Heritage T-Shirt" (ID: 2, Unit Price: 290.00 THB = 29,000 satang) — Quantity: `1`

#### Numbered Execution Actions:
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
9. Wait for order confirmation view (`/orders/:id`). Record the generated Order ID (e.g. `1` or `ord_xxx`).
10. Navigate to "My Orders" (`/orders`) from the navbar.

#### Specific Expected Results:
- [x] Order submission succeeds with HTTP 201 Created.
- [x] Confirmation screen shows Order ID, Placement Timestamp, and Status Badge explicitly set to `PLACED` (blue badge).
- [x] Order detail displays exact frozen snapshot prices (`unitPriceAtOrder`):
  - "UniMerch Classic Hoodie": unit price 590.00 THB, quantity 2, subtotal 1,180.00 THB.
  - "UniMerch Heritage T-Shirt": unit price 290.00 THB, quantity 1, subtotal 290.00 THB.
- [x] Total order amount is explicitly **1,470.00 THB** ($147,000$ satang).
- [x] In "My Orders" (`/orders`), the new order appears at the top of the list (sorted newest first, `createdAt DESC`).
- [x] Return to Catalog: "UniMerch Classic Hoodie" stock reflects atomic decrement: $25 - 2 = 23$; "UniMerch Heritage T-Shirt" reflects $50 - 1 = 49$.

---

### UAT-02: Input Boundaries, Zero-Stock & Inactive Item Protection
- **Test ID:** `UAT-02`
- **Category:** Business-Rule / Boundary Case
- **Linked Requirement / ACs:** `FR-05`, `BR-02`, `BR-06`, `AC-07`, `AC-08`, `AC-09`
- **Purpose:** Validate that invalid line quantities (0, -1, > 10, decimal values), zero-stock items, and inactive items are rejected with visible user errors, and that inventory and order records remain completely unchanged.
- **Primary Actor / Role:** `customer1` (`CUSTOMER`)
- **Preconditions:** Logged in as `customer1`. Catalog includes seeded item "Metal Ballpoint Pen Set" with `stockQuantity = 0` and inactive item "Vintage Canvas Tote Bag" (`isActive = false`).
- **Synthetic Inputs:**
  - Test Input A: Quantity `0`
  - Test Input B: Quantity `11` (exceeds max quantity per line `MAX_QTY_PER_LINE = 10`)
  - Test Input C: Empty Cart submission (`items: []`)
  - Test Input D: Zero-stock item ("Metal Ballpoint Pen Set", stock 0)
  - Test Input E: Inactive item ("Vintage Canvas Tote Bag", inactive)

#### Numbered Execution Actions:
1. On Catalog, attempt to enter quantity `0` or negative quantity `-1` for any product in the input field.
2. Attempt to add or checkout with quantity `0`.
3. Attempt to set quantity to `11` (exceeding maximum line limit of 10).
4. Inspect catalog for zero-stock product "Metal Ballpoint Pen Set" (Stock: 0). Observe product card state.
5. Attempt to add "Metal Ballpoint Pen Set" to cart or click "Order Now".
6. Inspect the catalog for inactive product "Vintage Canvas Tote Bag" (`isActive: false`).
7. If testing via API, issue `POST /api/orders` with `{ productId: <pen_set_id>, quantity: 1 }`.
8. Check "My Orders" (`/orders`) list.

#### Specific Expected Results:
- [x] **Quantity $\le 0$ & $> 10$ Rejection:** Client-side form blocks submission or server rejects with `HTTP 400 Bad Request`. A clear error message is displayed (e.g. *"Quantity must be between 1 and 10"*).
- [x] **Zero-Stock Protection (`AC-08`):** "Metal Ballpoint Pen Set" displays an "Out of Stock" indicator. "Add to Cart" button is disabled. If submitted via API, server responds with `HTTP 400 Bad Request` and error body indicating insufficient inventory.
- [x] **Inactive Product Isolation (`AC-09`):** "Vintage Canvas Tote Bag" is **completely omitted** from the Catalog UI (`isActive = false`). Direct API submission with its product ID returns `HTTP 400 Bad Request`.
- [x] **Negative Assertion (No Side Effects):** No order record is created in the database. Customer order count in "My Orders" does **not** increase. Stock quantities for all products remain strictly untouched.

---

### UAT-03: Order Ownership Isolation & Role Segregation
- **Test ID:** `UAT-03`
- **Category:** Forbidden Role / Ownership Case
- **Linked Requirement / ACs:** `FR-08`, `BR-05`, `BR-08`, `NFR-01`, `AC-03`, `AC-12`, `AC-13`, `AC-17`
- **Purpose:** Prove strict data isolation and role boundaries: a customer cannot view another customer's order by direct URL (must return 404 without leaking metadata), a customer cannot access operator fulfillment queues, and an operator cannot place customer orders.
- **Primary Actor / Role:** `customer1` (`CUSTOMER`), `customer2` (`CUSTOMER`), `operator1` (`OPERATOR`)
- **Preconditions:** Order placed by `customer1` during `UAT-01` (record Order ID, e.g. `1`).
- **Synthetic Inputs:** Target Order URL `/orders/<order1_id>` and API endpoint `/api/orders/<order1_id>`.

#### Numbered Execution Actions:
1. While logged in as `customer1`, confirm order `<order1_id>` is accessible at `https://s3c35c9bd-4d7hbszvwq-as.a.run.app/orders/<order1_id>`.
2. Click "Logout". Confirm session is cleared.
3. Log in as `customer2` (`customer2@example.com`).
4. In the browser address bar, directly navigate to `https://s3c35c9bd-4d7hbszvwq-as.a.run.app/orders/<order1_id>`.
5. Observe the response and UI display.
6. (API Verification) Send `GET https://s3c35c9bd-4d7hbszvwq-as.a.run.app/api/orders/<order1_id>` with `customer2` session cookie.
7. As `customer2`, attempt to navigate directly to the operator portal at `/operator/orders`.
8. Log out from `customer2` and log in as `operator1` (`operator1@example.com`).
9. As `operator1`, attempt to place an order via `POST /api/orders`.

#### Specific Expected Results:
- [x] **Ownership Isolation (`AC-12`):** When `customer2` navigates to `customer1`'s order URL, the application displays a "Not Found" error screen (HTTP 404).
- [x] **Zero Information Leakage:** Response payload is `{ "error": "Order not found" }`. No customer name, email, items, prices, or status metadata are leaked. The system behaves identically whether the order exists for another user or does not exist at all.
- [x] **Customer Role Boundary (`AC-13`):** When `customer2` navigates to `/operator/orders`, access is blocked: UI redirects to `/catalog` or renders a `403 Forbidden` unauthorized screen. No operator queues or customer orders are displayed.
- [x] **Operator Role Boundary (`AC-17`):** When `operator1` attempts `POST /api/orders`, server returns `HTTP 403 Forbidden`. Operators are strictly prohibited from generating purchases.

---

### UAT-04: Order State Machine, Duplicate-Accept Guard & Persistence
- **Test ID:** `UAT-04`
- **Category:** State / History / Persistence Case
- **Linked Requirement / ACs:** `FR-09`, `FR-10`, `BR-04`, `AC-10`, `AC-14`, `AC-15`, `AC-16`
- **Purpose:** Validate state transition integrity (`PLACED -> ACCEPTED`), verify that operator queue updates correctly, prove duplicate acceptance is rejected with HTTP 409 Conflict without side effects, and verify persistence across page reloads and re-logins.
- **Primary Actor / Role:** `customer1` (`CUSTOMER`), `operator1` (`OPERATOR`)
- **Preconditions:** Pending order from `UAT-01` in status `PLACED`.
- **Synthetic Inputs:** Target Order ID `<order1_id>`.

#### Numbered Execution Actions:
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

#### Specific Expected Results:
- [x] **State Transition (`AC-15`):** Acceptance returns `HTTP 200 OK`. The order status changes from `PLACED` to `ACCEPTED`. `acceptedAt` timestamp and operator ID are stamped.
- [x] **Operator Queue Behavior (`AC-14`):** The accepted order is removed from the pending queue. Queue total decreases by 1.
- [x] **Double-Accept Rejection (`AC-16`):** The duplicate acceptance attempt fails with **`HTTP 409 Conflict`** and body `{ "error": "Order is already accepted" }`. Order status, items, and `acceptedAt` timestamp remain completely unchanged.
- [x] **Customer Visibility & Persistence (`AC-10`, `AC-11`):** In `customer1`'s order list and order detail view, the status badge now displays `ACCEPTED` (green badge). All snapshot line items (Hoodie × 2, T-Shirt × 1) and grand total (1,470.00 THB) persist exactly across re-logins and hard reloads.

---

### UAT-05: Authentication Boundaries, Session Invalidation & Back-Button Protection
- **Test ID:** `UAT-05`
- **Category:** Authentication Lifecycle
- **Linked Requirement / ACs:** `FR-01`, `FR-02`, `FR-03`, `BR-07`, `NFR-01`, `AC-01`, `AC-02`, `AC-04`
- **Purpose:** Validate that invalid credentials return identical generic error messages without username enumeration, that session cookies are invalidated on logout, and that browser back navigation does not reveal authenticated data.
- **Primary Actor / Role:** Unauthenticated visitor, `customer1`
- **Preconditions:** Logged out state.
- **Synthetic Inputs:**
  - Case A: `unknown.user@example.com` + `RandomPassword999!` (Non-existent user)
  - Case B: `customer1@example.com` + `WrongPassword123!` (Existing user, incorrect password)
  - Case C: Valid `customer1` credentials

#### Numbered Execution Actions:
1. Navigate to `https://s3c35c9bd-4d7hbszvwq-as.a.run.app/login`.
2. Attempt login with non-existent email `unknown.user@example.com` and password `RandomPassword999!`. Observe error text.
3. Attempt login with existing user `customer1@example.com` and incorrect password `WrongPassword123!`. Observe error text.
4. Log in with valid credentials for `customer1`. Verify successful login into `/catalog`.
5. Navigate to "My Orders" (`/orders`) to load private customer orders.
6. Click "Logout" in the navbar.
7. Verify redirection to `/login` and that session cookie `sid` has expired / been deleted.
8. Click the browser's "Back" button ($\leftarrow$).

#### Specific Expected Results:
- [x] **No Username Enumeration (`AC-02`):** Both invalid login attempts (Cases A and B) return **identical** `HTTP 401 Unauthorized` responses with `{ "error": "Invalid email or password" }`. No indicator reveals whether the email exists.
- [x] **Session Cookie Security (`AC-01`):** Cookie `sid` is tagged with `HttpOnly` and `SameSite=Lax`.
- [x] **Logout Invalidation (`AC-04`):** Logout triggers `POST /api/auth/logout`. Server deletes session record from database and sets expired cookie header.
- [x] **Back-Button Protection:** Clicking "Back" after logout does **not** allow viewing cached order data or performing authenticated actions. Any API call initiated triggers `HTTP 401 Unauthorized`, and the UI forces redirection back to `/login`.

---

## 4. Execution Guidance & Sequence Notes for UAT Team (T2)

1. **Recommended Execution Sequence:**
   $$\text{UAT-05 (Auth)} \longrightarrow \text{UAT-01 (Order Placement)} \longrightarrow \text{UAT-03 (Isolation)} \longrightarrow \text{UAT-04 (Acceptance)} \longrightarrow \text{UAT-02 (Boundaries)}$$
2. **Independence:** `UAT-01`, `UAT-02`, and `UAT-05` can be executed independently. `UAT-03` and `UAT-04` rely on the order generated in `UAT-01`.
3. **Reset Procedure:** If any test fails or catalog state needs resetting, refer to the reset instructions in `docs/lab6/handoff.md`.
