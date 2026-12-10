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
