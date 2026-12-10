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
