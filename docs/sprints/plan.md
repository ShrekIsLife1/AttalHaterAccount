# Three-Sprint Product Plan

**Project:** UniMerch Campus Store (Theme 4: E-Commerce or Ordering System)  
**Course:** CPE 334 — Introduction to Software Engineering in the Age of AI Agents  
**Authors:** Student Ba (Author, Issue #4) & Student Cl (Reviewer)  
**Deliverable 2 Revision (`D2-02`):** Ba (`@ShrekIsLife1`, Author) & Cl (`@ClemDelGh`, Reviewer)  
**Status:** Updated Deliverable 2 Baseline (`2026-12-10` — synced with `docs/change-register.md` & `docs/project-deliverable-2/ISSUES_PLAN.md`)  

---

## 1. Executive Summary & Delivery Strategy

The UniMerch Campus Store is planned across three progressive, time-boxed sprints. The roadmap follows a strict **Specification-Driven Development (SDD)** and **Test-Driven Development (TDD)** discipline:
1. **Sprint 1 (Baseline & Working Slice):** Establish the core domain foundation, architectural conventions, database persistence, and a verified vertical slice covering authentication, product browsing, atomic multi-item ordering, customer order tracking, and operator order acceptance.
2. **Sprint 2 (Core Operational Expansion):** Expand operational control for store operators (catalog and inventory management), add order cancellation/rejection with automatic inventory rollback, implement the multi-stage physical fulfillment lifecycle, and integrate simulated payments.
3. **Sprint 3 (Hardening, Analytics & Experience):** Add analytical dashboards for store operations, full-text product search and order filtering, responsive design validation across screen sizes (375px to 1920px), and performance/reliability hardening.

---

## 2. Three-Sprint Roadmap Table

| Sprint | Checkpoint Date | Sprint Goal | Feature IDs & Scope | Key Dependencies | Completion Outcome / Deliverables |
|---|---|---|---|---|---|
| **Sprint 1** | **8 Nov 2026**<br>(Lab 5/6: 8 Dec 2026) | **Baseline Working Slice & Engineering Contracts (DELIVERED)**<br>Deliver an authoritative end-to-end purchasing workflow from authenticated customer catalog browsing to atomic multi-line order placement and operator order acceptance, hardened through Lab 5 cloud deployment & Lab 6 UAT remediation. | • **F-01:** Session Auth & RBAC (`CUSTOMER`, `OPERATOR`)<br>• **F-02:** Authoritative Catalog & Real-Time Stock<br>• **F-03:** Multi-Item Order Creation, Server Pricing & Atomic Decrement<br>• **F-04:** Customer Order History & Ownership Isolation<br>• **F-05:** Operator Order Queue & State Transition (`PLACED -> ACCEPTED`) | • Docker & GCP Cloud Run/SQL setup (Lab 5)<br>• PostgreSQL DB & Prisma schema<br>• Idempotent seed data | **Delivered (`v0.1.0-sprint1` / `e4749bb`):**<br>- Verified session auth, catalog, atomic order placement, 404 ownership isolation, and operator queue (`server`: 17/18 passed, 89 tests; `client`: 7/7 passed, 30 tests)<br>- Cloud Run + CI/CD merge gate (`Lab 5`)<br>- Independent UAT defects `#83`–`#86` fixed (`Lab 6`) |
| **Sprint 2** | **10–13 Dec 2026** | **Core Operational Expansion & Fulfillment Lifecycle (ACTIVE TARGET)**<br>Equip store staff with catalog and inventory management, implement customer cancellation and operator rejection with atomic inventory restitution, track multi-stage order fulfillment, and simulate checkout payment states (`UNPAID / PAID / FAILED`) + digital counter receipt. | • **F-06:** Operator Catalog & Stock Management (CRUD, restock, active toggle)<br>• **F-07:** Order Cancellation (`PLACED`) & Rejection (`PLACED`/`ACCEPTED`) with Stock Rollback<br>• **F-08:** Extended Fulfillment Lifecycle (`ACCEPTED -> PREPARING -> READY -> COMPLETED`)<br>• **F-09:** Simulated Payment (`UNPAID`, `PAID`, `FAILED`) & Digital Counter Receipt | • Sprint 1 baseline (`e4749bb`)<br>• Additive Prisma migration (`NFR-08`)<br>• Vitest Supertest & RTL verification stack (`CR-06`) | **Sprint 2 release increment (`v0.2.0-sprint2`):**<br>- Operator back-office catalog management<br>- Extended order state machine with `409` conflict guards<br>- Automated inventory restitution on cancel/reject<br>- Simulated payment states & counter pickup receipts<br>- Deliverable 2 Part B contracts, STS, TDD evidence, and GCP redeploy (`D2-11`) |
| **Sprint 3** | **Checkpoint: 13 Dec 2026** | **Operational Analytics (P0), Search & System Hardening (P1 Stretch)**<br>Deliver the required operator sales and order metrics dashboard (`F-10`), and execute prioritized stretch items (`F-11` search/filter, `F-12` responsive checks & `< 1000ms` latency benchmark) as capacity allows without sacrificing quality. | • **F-10 [P0 Required]:** Operator Order & Sales Metrics Dashboard (`D2-13`)<br>• **F-11 [P1 Stretch]:** Catalog Search & Order Filtering (`D2-14`)<br>• **F-12 [P1 Stretch]:** Responsive UI (`375px`–`1920px`), Latency Benchmark (`< 1000ms`), and Hardening (`D2-14`) | • Sprint 1 & 2 operational data models (`F-06`–`F-09`)<br>• Vitest Supertest/RTL (and optional Playwright if added in `D2-14`; `CR-06`) | **Integrated RC (`v0.3.0-rc1`, `D2-15`) & 13 Dec Plan (`D2-16`):**<br>- Required `F-10` analytics API + UI + E2E workflow delivered & deployed<br>- Stretch `F-11`/`F-12` items delivered if completed or cleanly scoped in Remaining-Work Plan (`D2-16`)<br>- Updated SRS/features/SDS/traceability & final PDF |

---

## 3. Feature Allocation and Dependency Graph

### 3.1 Feature Allocation Matrix
Every feature in the product inventory (`F-01` to `F-12`) is strictly allocated to exactly one sprint:
- **Sprint 1 (5 Features):** `F-01`, `F-02`, `F-03`, `F-04`, `F-05`
- **Sprint 2 (4 Features):** `F-06`, `F-07`, `F-08`, `F-09`
- **Sprint 3 (3 Features):** `F-10`, `F-11`, `F-12`

### 3.2 Inter-Feature Dependencies

```
[F-01: Session Auth & RBAC]
   │
   ├──────────────────────────────┬──────────────────────────────┐
   ▼                              ▼                              ▼
[F-02: Product Catalog]   [F-04: Order History]        [F-05: Operator Queue]
   │                              ▲                              ▲
   ▼                              │                              │
[F-03: Multi-Line Orders] ────────┴──────────────────────────────┘
   │
   ├──────────────────────────────┬──────────────────────────────┐
   ▼                              ▼                              ▼
[F-06: Operator Catalog]  [F-07: Cancel & Reject]       [F-08: Extended Lifecycle]
(Sprint 2)                (Sprint 2)                    (Sprint 2)
   │                              │                              │
   └──────────────┬───────────────┴──────────────────────────────┘
                  ▼
          [F-09: Simulated Payment] (Sprint 2)
                  │
   ┌──────────────┴───────────────┬──────────────────────────────┐
   ▼                              ▼                              ▼
[F-10: Metrics Dashboard] [F-11: Advanced Search]       [F-12: System Hardening]
(Sprint 3)                (Sprint 3)                    (Sprint 3)
```

- `F-01` serves as the foundational security layer for all protected customer and operator routes.
- `F-02` feeds catalog data to `F-03` for order composition and stock validation.
- `F-03` is the core transaction engine; `F-04` and `F-05` display and transition orders generated by `F-03`.
- `F-06`, `F-07`, `F-08`, and `F-09` build directly upon the Sprint 1 entities (`Product`, `Order`, `OrderItem`).
- `F-10`, `F-11`, and `F-12` consume historical transactional data and optimize the system for production release.

---

## 4. Sprint 1 Feasibility Justification

The scope selected for Sprint 1 is **highly feasible, strictly contained, and fully aligned with the course expectations**:
1. **Vertical Slice Cohesion:** Sprint 1 implements a single, complete business flow: Customer logs in $\rightarrow$ browses catalog $\rightarrow$ submits multi-item order with server-calculated price and atomic inventory decrement $\rightarrow$ reviews order history $\rightarrow$ Operator logs in $\rightarrow$ views queue $\rightarrow$ accepts order.
2. **Explicit Scope Exclusions (Zero External Bottlenecks):** By formally excluding live payment gateways (Stripe/PayPal), external courier/shipping APIs, and external SMS/email notification providers, the team eliminates external API credentials, webhook latency, and third-party downtime.
3. **Pre-Built Architectural Foundations:** Utilizing an Express/Node backend, React/Vite frontend, and Prisma ORM against a local PostgreSQL database enables fast local iteration, automatic type safety across frontend and backend, and rapid automated testing with Vitest and Supertest.
4. **Deterministic Seed Data:** Testing does not depend on dynamic external user registration; pre-configured, bcrypt-hashed demo accounts ($\ge 3$ customers, $\ge 2$ operators) allow reproducible, automated end-to-end verification.
5. **Team Workload Distribution:** With 15 granular issues in Deliverable 1 and 16 alternating issues (`D2-01`–`D2-16`) in Deliverable 2 (`docs/project-deliverable-2/ISSUES_PLAN.md`), parallel and alternating Author/Reviewer pairs ensure full contract-first TDD coverage.

---

## 5. Deliverable 2 Baseline Alignments (`CR-01`–`CR-06`)

All baseline revisions approved between Sprint 1 (`v0.1.0-sprint1`), Lab 5/6 (`e4749bb`), and Deliverable 2 execution are governed by `docs/change-register.md` (`CR-01`–`CR-06`) and `docs/project-deliverable-2/ISSUES_PLAN.md`, with automated E2E journeys verified via Vitest + Supertest (`server/tests/`) and Vitest + React Testing Library (`client/tests/`).
