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
