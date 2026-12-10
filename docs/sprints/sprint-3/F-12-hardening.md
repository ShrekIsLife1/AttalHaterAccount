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
