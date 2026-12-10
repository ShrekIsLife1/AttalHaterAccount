# UniMerch — Project Deliverable 2 (Final Report)

> **Status legend:** ✅ done · 🟡 pending post-merge manual release action · ⬜ missing

## Front Page ✅
- **Course:** CPE 334 — Introduction to Software Engineering in the Age of AI Agents (Semester 1/2026)
- **Team:** AttalHaterAccount — Clément Dominique Delrieu (`69540460016`, `@ClemDelGh`) & Baptiste Carré (`69540460014`, `@ShrekIsLife1`)
- **Theme / Context:** Theme 4 — E-Commerce / Ordering System (**UniMerch** Campus Store)
- **Repository URL:** `https://github.com/ShrekIsLife1/AttalHaterAccount`
- **Accepted Sprint 1 Tag:** `v0.1.0-sprint1` (`b011f66ff4a5dd891d441ba54d8089769c84af27`)
- **Lab 6 Fix Release (`main` HEAD at D2 start):** `e4749bb` (includes PR #92–#99)
- **Sprint 2 Release Tag / Commit:** `v0.2.0-sprint2` (`823c22b72caa49c73f623add8f7050f36f129b00`, `PR #128`)
- **Integrated Release Candidate Branch / Commit:** `sprint3-staging` (`f98aa00` RC verified; release merge to `main` → `v0.3.0-rc1` queued after `D2-16`)
- **Deployed URL & Live Version (`2026-12-10`):** `https://s3c35c9bd-4d7hbszvwq-as.a.run.app` · `/api/version` = `823c22b72caa49c73f623add8f7050f36f129b00` (`v0.2.0-sprint2`), `/api/health` `200 OK`, `/api/ready` `200 {"status":"ready","db":"connected"}`

## Navigation Table ✅ *(verified against `Deliverable-2-Final.pdf`, 32 pages)*
| Part | Section | Pages | IDs Covered |
|---|---|---|---|
| Part A | Sprint 1 Continuity & Change Status | `2–3` | `F-01`–`F-05`, `v0.1.0-sprint1`, `#83`–`#86`, `CR-01`–`CR-06` |
| Part B | Sprint 2 Contracts & Working Increment | `4–13` | `F-06`–`F-09`, `AC-19`–`AC-38`, `TEST-27`–`TEST-51`, `v0.2.0-sprint2` |
| Part C | Sprint 3 Contracts & Progress | `14–16` | `F-10`–`F-12`, `AC-39`–`AC-48`, `TEST-52`–`TEST-62` |
| Part D | Updated Requirements & Traceability | `17` | `FR-01`–`FR-13`, `BR-01`–`BR-14`, `NFR-01`–`NFR-08` |
| Part E | Integrated Release Candidate (+ Tables `p. 19–32`) | `18` | `sprint3-staging` (`f98aa00`), `v0.3.0-rc1`, Cloud Run |

## Version Table ✅
| Version | Tag | Commit | Date | Deployed? | CI Run |
|---|---|---|---|---|---|
| Sprint 1 Freeze | `v0.1.0-sprint1` | `b011f66` | 2026-11-08 | Tag only | — |
| Lab 5 + Lab 6 Fixes | — | `e4749bb` | 2026-12-08 | Cloud SQL paused (`503` `/api/ready`, `/api/version` = `548ff0e`) | `test-and-docker` PASS |
| Sprint 2 Release | `v0.2.0-sprint2` | `823c22b` | 2026-12-10 | Yes (`Cloud Run` live, DB connected) | [`48504815098`](https://github.com/ShrekIsLife1/AttalHaterAccount/actions/runs/48504815098) PASS |
| Integrated RC | `v0.3.0-rc1` *(staging)* | `f98aa00` | 2026-12-10 | Pending `sprint3-staging -> main` release merge | Local RC verified (`issue-15_rc_*.txt`) |

---

## Part A — Sprint 1 Continuity and Change Status ✅
### A.1 Accepted Sprint 1 Release & Baseline Audit ✅ (D2-01)
See `docs/project-deliverable-2/audit.md` and `docs/project-deliverable-2/evidence/issue-01_baseline_*.txt`.

### A.2 Continuity Demonstration ✅ *(D2-16)*
All Sprint 1 capabilities (`F-01` Login & RBAC, `F-02` Product Catalog, `F-03` Cart & Order Placement, `F-04` Order History, `F-05` Operator Queue Accept) continue operating intact alongside Sprint 2 and Sprint 3 changes (`evidence/issue-16_continuity-demo.txt`):
- **API E2E Continuity (`server/tests/sprint-1/e2e-workflow.api.test.ts` — `TEST-24`, `TEST-25`, `TEST-26`):** `1 passed (1)` (`3 passed (3)` in `945ms`) verifying Customer purchasing flow, Operator queue accept flow, and access-boundary guardrails against PostgreSQL 16.
- **UI E2E Continuity (`client/tests/sprint-1/WorkflowE2E.test.tsx` — `TEST-24`, `TEST-25`, `TEST-26`):** `1 passed (1)` (`4 passed (4)` in `384ms`) verifying end-to-end React workflows intact with zero regressions.
- **Live Cloud Run Continuity (`https://s3c35c9bd-4d7hbszvwq-as.a.run.app`):** `/api/health` returned `{"status":"ok","service":"TokTickIT API"}`, `/api/version` returned `{"commit":"823c22b72caa49c73f623add8f7050f36f129b00"}`, and `/api/ready` returned `{"status":"ready","db":"connected"}`.
### A.3 Change / Defect Register ✅ *(D2-02)*
Maintained in `docs/change-register.md` and synchronized across requirements (`EV-02`: `issue-02_requirements-sync-check.txt`). All **4 UniMerch Lab 6 UAT defects** received on `548ff0e` (`#83`–`#86`) completed TDD RED→GREEN remediation and shipped on `main` (`e4749bb`, PR `#99`):
- **#83 (`UAT-DEF-01` / `#87`, PR `#94`):** Kept `<Checkout />` mounted in `client/src/App.tsx` so `order-confirmation-banner` renders (`F-03`).
- **#84 (`UAT-DEF-02` / `#88`, PR `#92`):** Enforced strict positive integer IDs (`parsePositiveIntId` in `server/src/domain/parseId.ts`) preventing `1.5` truncation / `1e30` Prisma `500` traces (`F-04`, `F-05`, `NFR-07`).
- **#85 (`UAT-DEF-03` / `#89`, PR `#95`):** Clamped Catalog/Cart/Checkout quantities to `Math.min(10, stockQuantity)` (`F-02`, `F-03`, `BR-02`).
- **#86 (`UAT-DEF-04` / `#90`, PR `#93`):** Replaced local `formatPrice` with shared `formatTHB` (`฿`) in `OperatorOrders.tsx` (`F-05`, `BR-01`).

### A.4 Approved Baseline Revisions + Rationale ✅ *(D2-02)*
Revisions `CR-01`–`CR-06` (`docs/change-register.md` §2) resolve `D2-01` drift without modifying Sprint 1 frozen guarantees:
1. **`CR-01` Deliverable Folder:** Artifacts stored under `docs/project-deliverable-2/` (avoiding collision with Lab 5's `docs/deliverable-2/`).
2. **`CR-02` `FR`/`BR` Alignment:** Reconciled `docs/features.md` & `docs/traceability.md` to canonical `docs/srs.md` `FR-01`–`FR-13` and `BR-01`–`BR-08` ordering, plus added Sprint 2/3 Business Rules `BR-09`–`BR-14`.
3. **`CR-03` New NFRs:** Preserved `NFR-01`–`NFR-06` untouched and added **`NFR-07`** (Uniform Safe Error Envelope & Strict ID Validation) and **`NFR-08`** (Additive Migration & Backward-Compatible Schema Safety).
4. **`CR-04` Payment Lifecycle (`FR-11` / `F-09`):** Refined payment status from `PENDING -> PAID` to **`UNPAID` (default), `PAID`, `FAILED`** (retryable `FAILED -> PAID`) with synthetic `paymentReference` and digital counter receipt.
5. **`CR-05` Continuous AC Numbering:** Locked `AC-01`–`AC-18` as Sprint 1 baseline (`TEST-01`–`TEST-26` + Lab 6 tests) and reserved **`AC-19+`** for Sprint 2 (`D2-03`/`D2-04`) and Sprint 3 (`D2-12`).
6. **`CR-06` Test Stack & Sprint 3 Priority:** Aligned E2E test references to Vitest + Supertest/RTL (no Playwright `e2e/` folder in baseline); prioritized `F-10` as P0 required (`D2-13`) and `F-11`/`F-12` as P1 stretch (`D2-14` / `D2-16`).

### A.5 Status of Lab 5–7 Findings ✅ *(D2-02)*
- **Lab 5 (`L5-01`–`L5-04`, `#16`–`#25`):** Environment config/secret guards (`seed-config.test.ts`, `config.unit.test.ts`), `/api/health`/`/api/ready`/`/api/version`, unified Docker/WIF/merge-gate CI (`test-and-docker`), and post-deploy smoke checks are all **Resolved** on `e4749bb`. Cloud SQL `s3c35c9bd-pg` pause between demos (`503` on `/api/ready` in `D2-01`) is an expected cost-control procedure (`TEST-L5-50`), resumed in `D2-11` & `D2-15`.
- **Lab 6 (Incoming `#83`–`#86` & Outgoing `#73`–`#76`):** All 4 UniMerch defects resolved & merged (`e4749bb`); all 4 outgoing MoneyLogger defects retested (`L6-12`, `PR #98`) and **Accepted** (`L6-13`, `PR #100`).
- **Lab 7:** **Not Applicable / None in Repo** — no separate Lab 7 issue set exists; Lab 5 & Lab 6 learnings flow directly into Deliverable 2.

---

## Part B — Sprint 2 Contracts and Working Increment ✅
### B.1 Contracts (`F-06`–`F-09`) & Data/State Model ✅ *(D2-03)*
All 4 Sprint 2 feature contracts and the 7×7 order state machine / additive migration model are specified prior to implementation under `docs/sprints/sprint-2/`:
- **`F-06` (`F-06-catalog-management.md`, `AC-19`–`AC-24`):** `GET/POST /api/operator/products`, `PATCH /api/operator/products/:id`, validation ranges, `409` duplicate `lower(name)`, deactivate-not-delete, historical price snapshot preservation (`BR-04`, `BR-09`).
- **`F-07` (`F-07-reject-cancel.md`, `AC-25`–`AC-29`):** `POST /api/orders/:id/cancel` (owner, `PLACED` only) & `POST /api/operator/orders/:id/reject` (`PLACED`/`ACCEPTED`, required reason 1–200 chars), atomic `prisma.$transaction` stock restoration + `OrderStatusHistory` + concurrency guard (`BR-10`, `BR-11`).
- **`F-08` (`F-08-fulfillment.md`, `AC-30`–`AC-33`):** `POST /api/operator/orders/:id/prepare|ready|complete` (`ACCEPTED -> PREPARING -> READY -> COMPLETED`, `COMPLETED` requires `paymentStatus === 'PAID'`), read-only `statusHistory` timeline (`BR-12`).
- **`F-09` (`F-09-simulated-payment.md`, `AC-34`–`AC-38`):** `POST /api/orders/:id/pay` (`SUCCESS|FAIL`, `UNPAID/FAILED -> PAID/FAILED`), authoritative server total, synthetic `paymentReference`, digital counter pickup receipt (`BR-13`).
- **`data-and-state-model.md`:** Full 7×7 `(from, to, actor)` transition matrix, Mermaid state diagram, additive Prisma schema + backfill specification (`NFR-08`), and conditional `WHERE status = ...` concurrency rule.

### B.2 STS & Definition of Done ✅ *(D2-04)*
- **Software Test Specification (`docs/sprints/sprint-2/sts.md`):** Specifies **`TEST-27`–`TEST-51`** across Unit, Vitest/Supertest API, Vitest/RTL UI, additive migration/backfill (`NFR-08`), concurrency race safety (`Promise.all`), and E2E journeys covering **`AC-19`–`AC-38`**.
- **Definition of Done (`docs/sprints/sprint-2/definition-of-done.md`):** Enforces contract & 7×7 guard compliance, `NFR-07`/`NFR-08`, strict RED-before-GREEN commits (`D2-05`–`D2-09`), zero weakened assertions, full regression + `npm run build` checks, and Living Draft + evidence updates in every PR.
- **System SDS (`docs/system-sds.md`):** Extended ER diagram with `OrderStatusHistory` + Sprint 2 `Order`/`Product` fields, added `/operator/catalog` & 9 Sprint 2 API endpoints, updated the 7×7 order lifecycle state diagram, and finalized the complete Sprint 1 + Sprint 2 **Role & Permission Matrix** (§5).

### B.3 History Table (Contract / RED / GREEN / Merge) ✅
| Feature / Scope | Contract Commit | RED Commit | GREEN Commit | Merge PR |
|---|---|---|---|---|
| `F-06`–`F-09` & Data/State Model (`D2-03`) | `7c39344` (`issue/d2-03-sprint2-contracts`) | — (Spec) | — (Spec) | PR `#120` (`c6535b4`) |
| Sprint 2 STS, DoD & SDS Permission Matrix (`D2-04`) | `750e188` (`issue/d2-04-sprint2-sts-dod`) | — (Spec) | — (Spec) | PR `#121` (`44e72e0`) |
| Migration & State Machine (`D2-05`) | `7c39344` | `bb8d6e7` | `a467467` | PR `#122` (`3b6af98`) |
| `F-06` Operator Catalog Management (`D2-06`) | `7c39344` / `750e188` | `17773a8` | `e8c27c5` | PR `#123` (`94f6ee8`) |
| `F-07` Reject & Cancel with Stock Rollback (`D2-07`) | `7c39344` / `750e188` | `02719ff` | `ea8d444` | PR `#124` (`7437134`) |
| `F-08` Fulfillment Lifecycle (`D2-08`) | `7c39344` / `750e188` | `50e8580` | `f58a82f` | PR `#125` (`560aea1`) |
| `F-09` Simulated Payment & Counter Receipt (`D2-09`) | `7c39344` / `750e188` | `418b857` | `13c2111` | PR `#126` (`1a4beaf`) |
| Hardening, Permission Matrix & E2E (`D2-10`) | `750e188` (`sts.md`) | — (`TEST-49..51`) | `issue/d2-10-sprint2-regression-e2e` | PR `#127` (`2187b11`) |
| Sprint 2 Release to `main` (`D2-11`) | `sprint2-staging` | Full CI (`48504815098`) | `823c22b` (`v0.2.0-sprint2`) | PR `#128` (`823c22b`) |
### B.4 Sprint 2 Feature Completion Table ✅ *(Released via D2-11 `v0.2.0-sprint2`)*
| Feature | AC | Implementation | Executed Verification | Result | Accepted Release |
|---|---|---|---|---|---|
| **Schema & State Machine (`NFR-08`, `BR-12`)** | Foundation | `20261210000000_sprint2_lifecycle`, `server/src/domain/orderStateMachine.ts`, `parseId.ts` | `migration-backfill.api.test.ts` (`TEST-27`), `order-state-machine.unit.test.ts` (`TEST-28`) | ✅ **PASS** (`sprint2-staging`) | ✅ `v0.2.0-sprint2` (`PR #128`, `823c22b`) |
| **`F-06` Operator Catalog Management** | `AC-19`–`AC-24` | `productValidation.ts`, `operatorProducts.ts`, `OperatorCatalog.tsx`, `Navbar.tsx` | `operator-products.api.test.ts` (`TEST-29..33`), `OperatorCatalog.test.tsx` (`TEST-34`), `TEST-49..51` | ✅ **PASS** (`sprint2-staging`) | ✅ `v0.2.0-sprint2` (`PR #128`, `823c22b`) |
| **`F-07` Reject & Cancel w/ Stock Rollback** | `AC-25`–`AC-29` | `orders.ts` (`/cancel`), `operatorOrders.ts` (`/reject`, `/accept`), `OrderDetail.tsx`, `OperatorOrders.tsx` | `orders-reject-cancel.api.test.ts` (`TEST-35..38`), `OrderDetail/OperatorOrders.test.tsx` (`TEST-39`), `TEST-49..51` | ✅ **PASS** (`sprint2-staging`) | ✅ `v0.2.0-sprint2` (`PR #128`, `823c22b`) |
| **`F-08` Extended Fulfillment Lifecycle** | `AC-30`–`AC-33` | `operatorOrders.ts` (`/prepare`, `/ready`, `/complete`, `?scope=active`), `orders.ts` (`statusHistory`), `OperatorOrders.tsx`, `OrderDetail.tsx` | `orders-fulfillment.api.test.ts` (`TEST-40..43`), `OperatorOrders/OrderDetail.test.tsx` (`TEST-43`), `TEST-49..51` | ✅ **PASS** (`sprint2-staging`) | ✅ `v0.2.0-sprint2` (`PR #128`, `823c22b`) |
| **`F-09` Simulated Payment & Counter Receipt** | `AC-34`–`AC-38` | `orders.ts` (`/pay`), `OrderDetail.tsx` (Payment controls & Digital Receipt), `OperatorOrders.tsx` | `orders-payment.api.test.ts` (`TEST-44..47`), `OrderDetail.test.tsx` (`TEST-48`), `TEST-49..51` | ✅ **PASS** (`sprint2-staging`) | ✅ `v0.2.0-sprint2` (`PR #128`, `823c22b`) |
| **Security & E2E Hardening (`NFR-01`, `NFR-07`)** | `AC-19`–`AC-38` | `orders.ts` (integer `productId` pre-check & sanitized `500`s), `operatorOrders.ts` (sanitized `500`s) | `authorization-s2.api.test.ts` (`TEST-49`), `e2e-sprint2.api.test.ts` (`TEST-50`), `Sprint2WorkflowE2E.test.tsx` (`TEST-51`) | ✅ **PASS** (`sprint2-staging`) | ✅ `v0.2.0-sprint2` (`PR #128`, `823c22b`) |

### B.5 AC → TEST → File → Result ✅ *(100% Executed through D2-10)*
| AC ID | Feature | Executed `TEST` IDs | Executed Test File(s) | Result |
|---|---|---|---|---|
| `AC-19` | `F-06` | `TEST-29`, `TEST-50` | `operator-products.api.test.ts`, `e2e-sprint2.api.test.ts` | ✅ **PASS** (`TEST-29` `D2-06`, `TEST-50` `D2-10`) |
| `AC-20` | `F-06` | `TEST-30`, `TEST-49` | `operator-products.api.test.ts`, `authorization-s2.api.test.ts` | ✅ **PASS** (`TEST-30` `D2-06`, `TEST-49` `D2-10`) |
| `AC-21` | `F-06` | `TEST-31`, `TEST-50` | `operator-products.api.test.ts`, `e2e-sprint2.api.test.ts` | ✅ **PASS** (`TEST-31` `D2-06`, `TEST-50` `D2-10`) |
| `AC-22` | `F-06` | `TEST-32`, `TEST-50` | `operator-products.api.test.ts`, `e2e-sprint2.api.test.ts` | ✅ **PASS** (`TEST-32` `D2-06`, `TEST-50` `D2-10`) |
| `AC-23` | `F-06` | `TEST-33`, `TEST-49` | `operator-products.api.test.ts`, `authorization-s2.api.test.ts` | ✅ **PASS** (`TEST-33` `D2-06`, `TEST-49` `D2-10`) |
| `AC-24` | `F-06` | `TEST-34`, `TEST-51` | `OperatorCatalog.test.tsx`, `Sprint2WorkflowE2E.test.tsx` | ✅ **PASS** (`TEST-34` `D2-06`, `TEST-51` `D2-10`) |
| `AC-25` | `F-07` | `TEST-35`, `TEST-50` | `orders-reject-cancel.api.test.ts`, `e2e-sprint2.api.test.ts` | ✅ **PASS** (`TEST-35` `D2-07`, `TEST-50` `D2-10`) |
| `AC-26` | `F-07` | `TEST-36`, `TEST-50` | `orders-reject-cancel.api.test.ts`, `e2e-sprint2.api.test.ts` | ✅ **PASS** (`TEST-36` `D2-07`, `TEST-50` `D2-10`) |
| `AC-27` | `F-07` | `TEST-37` | `orders-reject-cancel.api.test.ts` | ✅ **PASS** (`TEST-37`, `D2-07`) |
| `AC-28` | `F-07` | `TEST-38`, `TEST-49` | `orders-reject-cancel.api.test.ts`, `authorization-s2.api.test.ts` | ✅ **PASS** (`TEST-38` `D2-07`, `TEST-49` `D2-10`) |
| `AC-29` | `F-07` | `TEST-39`, `TEST-51` | `OrderDetail.test.tsx`, `OperatorOrders.test.tsx`, `Sprint2WorkflowE2E.test.tsx` | ✅ **PASS** (`TEST-39` `D2-07`, `TEST-51` `D2-10`) |
| `AC-30` | `F-08` | `TEST-40`, `TEST-50` | `orders-fulfillment.api.test.ts`, `e2e-sprint2.api.test.ts` | ✅ **PASS** (`TEST-40` `D2-08`, `TEST-50` `D2-10`) |
| `AC-31` | `F-08` | `TEST-41`, `TEST-28` | `orders-fulfillment.api.test.ts`, `order-state-machine.unit.test.ts` | ✅ **PASS** (`TEST-28` `D2-05`, `TEST-41` `D2-08`) |
| `AC-32` | `F-08` | `TEST-42`, `TEST-28` | `orders-fulfillment.api.test.ts`, `order-state-machine.unit.test.ts` | ✅ **PASS** (`TEST-28` `D2-05`, `TEST-42` `D2-08`) |
| `AC-33` | `F-08` | `TEST-43`, `TEST-49`, `TEST-51` | `orders-fulfillment.api.test.ts`, `authorization-s2.api.test.ts`, `OrderDetail.test.tsx`, `OperatorOrders.test.tsx`, `Sprint2WorkflowE2E.test.tsx` | ✅ **PASS** (`TEST-43` `D2-08`, `TEST-49`/`51` `D2-10`) |
| `AC-34` | `F-09` | `TEST-44`, `TEST-50` | `orders-payment.api.test.ts`, `e2e-sprint2.api.test.ts` | ✅ **PASS** (`TEST-44` `D2-09`, `TEST-50` `D2-10`) |
| `AC-35` | `F-09` | `TEST-45` | `orders-payment.api.test.ts` | ✅ **PASS** (`TEST-45`, `D2-09`) |
| `AC-36` | `F-09` | `TEST-46`, `TEST-49` | `orders-payment.api.test.ts`, `authorization-s2.api.test.ts` | ✅ **PASS** (`TEST-46` `D2-09`, `TEST-49` `D2-10`) |
| `AC-37` | `F-09` | `TEST-47`, `TEST-50` | `orders-payment.api.test.ts`, `e2e-sprint2.api.test.ts` | ✅ **PASS** (`TEST-47` `D2-09`, `TEST-50` `D2-10`) |
| `AC-38` | `F-09` | `TEST-48`, `TEST-51` | `OrderDetail.test.tsx`, `Sprint2WorkflowE2E.test.tsx` | ✅ **PASS** (`TEST-48` `D2-09`, `TEST-51` `D2-10`) |
*(Migration & Backfill `NFR-08` mapped to `TEST-27` in `server/tests/sprint-2/migration-backfill.api.test.ts` — **PASS** in `D2-05`; Pure state machine `TEST-28` in `server/tests/sprint-2/order-state-machine.unit.test.ts` — **PASS** in `D2-05`.)*
### B.6 TDD RED/GREEN Evidence ✅
- **D2-10 (`#110` Security Audit, Permission Matrix & Cross-Feature E2E `TEST-49`–`TEST-51`):**
  - **Audit Hardening:** Added strict `parsePositiveIntId` pre-check on `productId` in `POST /api/orders` (`orders.ts` — converts decimal/`1e30` overflows from Prisma `500` into safe `400 Invalid product ID`), sanitized unhandled `500` catch responses in `orders.ts` & `operatorOrders.ts` (logging via `console.error` without leaking `err?.message` to clients), and included `statusHistory` on `POST /api/orders/:id/pay` responses when merging `D2-08` + `D2-09`.
  - **Executed Suites (`issue-10_D2-10_regression.txt`):** `authorization-s2.api.test.ts` (`TEST-49`, `3/3`) + `e2e-sprint2.api.test.ts` (`TEST-50`, `3/3`) → `2 passed (2)` (`6 passed (6)`); `Sprint2WorkflowE2E.test.tsx` (`TEST-51`) → `1 passed (1)` (`2 passed (2)`); full `server` → `25 passed | 1 skipped (26)` (`119 passed | 1 todo (120)`); full `client` → `11 passed (11)` (`41 passed | 2 todo (43)`); both `tsc` and `vite build` (`1.02s`) exited `0`.
- **D2-09 (`#109` `F-09` Simulated Payment):**
  - **RED (`418b857`):** Added `orders-payment.api.test.ts` (`TEST-44`–`TEST-47`) and `OrderDetail.test.tsx` (`TEST-48`) (`issue-09_D2-09_red.txt`).
  - **GREEN:** Implemented `POST /api/orders/:id/pay` (`SUCCESS|FAIL`, conditional `WHERE status IN (...) AND paymentStatus IN (...)`, authoritative server total, `SIM-...` reference), `OrderDetail.tsx` Pay simulator + Digital Counter Receipt, and `OperatorOrders.tsx` payment badge. `orders-payment.api.test.ts` (`4 passed`), `OrderDetail.test.tsx` (`3 passed`), full `server` (`22 passed | 1 skipped`, `109 passed | 1 todo`), `server` & `client` builds (`exit 0`, `issue-09_D2-09_green.txt`).
- **D2-08 (`#108` `F-08` Fulfillment Lifecycle `PREPARING -> READY -> COMPLETED`):**
  - **RED (`50e8580`):** Added `orders-fulfillment.api.test.ts` (`3 failed | 1 passed (4)` due to `404` on `/prepare`, `/ready`, `/complete`) and `TEST-43` assertions in `OperatorOrders.test.tsx` & `OrderDetail.test.tsx` (`2 failed | 3 passed (5)`) (`issue-08_D2-08_red.txt`).
  - **GREEN:** Implemented atomic transactional `/prepare`, `/ready`, `/complete` (`paymentStatus === 'PAID'` guard) + `?scope=active` queue option in `operatorOrders.ts`, initial `PLACED` `OrderStatusHistory` + `statusHistory` timeline payload in `orders.ts`, and single next-action buttons + `paymentStatus` badge (`OperatorOrders.tsx`) & read-only timeline (`OrderDetail.tsx`). Targeted server `4/4`, targeted client `5/5`, full server `22 passed | 1 skipped (23)` (`109 passed | 1 todo (110)`), full client `10 passed (10)` (`38 passed | 2 todo (40)`), both `tsc`/`vite` builds exited `0` (`issue-08_D2-08_green.txt`).
- **D2-07 (`#107` `F-07` Reject & Cancel):**
  - **RED (`02719ff`):** Added `orders-reject-cancel.api.test.ts`, `OrderDetail.test.tsx`, `OperatorOrders.test.tsx` (`issue-07_D2-07_red.txt`).
  - **GREEN:** Implemented `POST /api/orders/:id/cancel`, `POST /api/operator/orders/:id/reject`, and conditional `PATCH /api/operator/orders/:id/accept` in `prisma.$transaction` with stock rollback + `OrderStatusHistory`, plus `OrderDetail.tsx` & `OperatorOrders.tsx` UI. Targeted `orders-reject-cancel.api.test.ts` (`4 passed`), `OrderDetail.test.tsx` (`2 passed`), `OperatorOrders.test.tsx` (`1 passed`), full `server` (`21 passed | 1 skipped`, `105 passed | 1 todo`), `server` & `client` builds (`exit 0`). *Disclosed:* in full `client` run, `WorkflowE2E.test.tsx` `TEST-25` failed at `findByText(/Incoming Orders Queue/i)` after `TEST-24`, while passing in isolation (`-t "Full Operator Journey"`).
- **D2-05 (`#105` Migration & State Machine):**
  - **RED (`bb8d6e7`):** `cd server && npm test -- --run tests/sprint-2/` → `2 failed | 2` (`order-state-machine.unit.test.ts` missing module, `migration-backfill.api.test.ts` missing `paymentStatus` column; saved in `issue-05_D2-05_red.txt`).
  - **GREEN:** Applied additive migration `20261210000000_sprint2_lifecycle` (`OrderStatusHistory`, `paymentStatus`, `CHECK` constraints, `LOWER(name)` unique index, backfill) and `server/src/domain/orderStateMachine.ts`. Targeted `tests/sprint-2/`: `2 passed (2)`, `4 passed (4)`. Full server: `19 passed | 1 skipped (20)`, `93 passed | 1 todo (94)`; client: `7 passed (7)`, `30 passed | 2 todo (32)`; both `tsc`/`vite` builds exited `0` (`issue-05_D2-05_green.txt`).
- **D2-06 (`#106` `F-06` Operator Catalog & Stock Management):**
  - **RED (`17773a8`):** `server/tests/sprint-2/operator-products.api.test.ts` → `8 failed (8)` (`/api/operator/products*` returning `404`); `client/tests/sprint-2/OperatorCatalog.test.tsx` → `Failed Suites 1` (missing `OperatorCatalog.tsx`) (`issue-06_D2-06_red.txt`).
  - **GREEN:** Implemented `server/src/domain/productValidation.ts`, `server/src/routes/operatorProducts.ts` (`GET/POST /api/operator/products`, `PATCH /api/operator/products/:id`, `parsePositiveIntId`, `lower(name)` `409` duplicate guard), `client/src/components/OperatorCatalog.tsx`, `client/src/api.ts` helpers, and operator `Manage Products` navigation (`Navbar.tsx` + `App.tsx`). Full server: `20 passed | 1 skipped (21)` (`101 passed | 1 todo (102)`, incl. `operator-products.api.test.ts` `8/8`); full client: `8 passed (8)` (`33 passed | 2 todo (35)`, incl. `OperatorCatalog.test.tsx` `3/3`); both builds exited `0` (`issue-06_D2-06_green.txt`).
### B.7 Program Demonstrations & Test Excerpts ✅ *(D2-16)*
- **Test Excerpt 1 — Sprint 2 E2E & Authorization (`evidence/issue-10_D2-10_regression.txt`):**
  ```text
  ✓ tests/sprint-2/authorization-s2.api.test.ts (3) 687ms
  ✓ tests/sprint-2/e2e-sprint2.api.test.ts (3) 1281ms
  ✓ tests/sprint-2/Sprint2WorkflowE2E.test.tsx (2) 858ms
  ```
- **Test Excerpt 2 — Integrated Sprint 1–3 RC Verification (`evidence/issue-15_rc_server.txt`, `evidence/issue-15_rc_client.txt`):**
  ```text
  Server: Test Files  30 passed | 1 skipped (31)  |  Tests  128 passed | 1 todo (129)  |  tsc exit 0
  Client: Test Files  15 passed (15)              |  Tests   49 passed | 2 todo (51)   |  vite build exit 0
  ```
- **Issue/PR Chain 1 (Sprint 2 Increment -> `v0.2.0-sprint2` on `main`):** `#103` (`PR #120`) → `#104` (`PR #121`) → `#105` (`PR #122`) → `#106` (`PR #123`) → `#107` (`PR #124`) → `#108` (`PR #125`) → `#109` (`PR #126`) → `#110` (`PR #127`) → `#111` (`PR #128` → `main` `823c22b`).
- **Issue/PR Chain 2 (Sprint 3 Contracts & Features -> `sprint3-staging`):** `#112` (`PR #129`) → `#113` (`PR #130`, `F-10`) → `#114` (`PR #131`, `F-11`/`F-12`) → `#115` (`PR #132`, Traceability/RC) → `#116` (`D2-16` Final PDF & Readiness).
### B.8 Issue/PR Chains & Staging Integration ✅
- **Integration Branch:** `sprint2-staging` accumulated Sprint 2 specs, TDD implementations, and E2E verification sequentially across reviewed PRs targeting `sprint2-staging` (`#118` `D2-01` → `#119` `D2-02` → `#120` `D2-03` → `#121` `D2-04` → `#122` `D2-05` → `#123` `D2-06` → `#124` `D2-07` → `#125` `D2-08` → `#126` `D2-09` → `#127` `D2-10`), using merge commits (`--merge`) on all TDD PRs prior to `D2-11` (`PR #128`, `sprint2-staging -> main`, `823c22b`). `sprint3-staging` continued the same `--merge` workflow across `PR #129`–`PR #132`.

---

## Part C — Sprint 3 Contracts and Progress ✅
### C.1 Contracts (`F-10`–`F-12`), STS & DoD ✅ *(D2-12)*
- **Feature Contracts (`docs/sprints/sprint-3/`):**
  - [`F-10-order-sales-summaries.md`](../sprints/sprint-3/F-10-order-sales-summaries.md) (**`P0` Required**, `AC-39`–`AC-43`): Defines `GET /api/operator/analytics` (`?from=&to=` YYYY-MM-DD bounds, `400` on invalid/inverted dates, `401`/`403` RBAC, `netRevenueMinor` in THB satang excluding `CANCELLED`/`REJECTED`, `statusBreakdown`, `paymentBreakdown`, `topProducts`, `dailySummary`) and the `OperatorAnalytics.tsx` dashboard view (`Sales Analytics` nav link for `OPERATOR` only).
  - [`F-11-order-search-filter.md`](../sprints/sprint-3/F-11-order-search-filter.md) (**`P1` Stretch**, `AC-44`–`AC-46`): Defines optional `?q=` catalog search (max 100 chars, case-insensitive, active products only), customer/operator order status & email filters (`?status=`, `?email=`), and dynamic client filtering preserving bare Sprint 1/2 routes.
  - [`F-12-hardening.md`](../sprints/sprint-3/F-12-hardening.md) (**`P1` Stretch**, `AC-47`–`AC-48`): Defines `< 1000ms` server response SLA verification (`NFR-05`) and `375px` / `768px` / `1920px` responsive Bootstrap layout checks (`NFR-06`).
- **Verification Plan & Quality Gate:** Authored [`sts.md`](../sprints/sprint-3/sts.md) mapping **`TEST-52`–`TEST-62`** (`server/tests/sprint-3/` & `client/tests/sprint-3/`) to `AC-39`–`AC-48`, [`definition-of-done.md`](../sprints/sprint-3/definition-of-done.md) enforcing `P0` (`F-10`) before `P1` stretch work and TDD RED→GREEN rules, and [`status.md`](../sprints/sprint-3/status.md) tracking the `D2-12` baseline (`issue-12_sprint3-contracts-check.txt`).
### C.2 Sprint 3 Feature Status Table ✅ *(D2-14)*
| Feature | Priority | Issue | Status | Notes |
|---|---|---|---|---|
| **Contracts, STS & DoD (`F-10`–`F-12`)** | `P0` | `D2-12` (`#112`) | **Accepted** | Contracts (`AC-39`–`AC-48`), STS (`TEST-52`–`TEST-62`), DoD & tracker merged (`PR #129`). |
| **`F-10` Operator Order & Sales Metrics Dashboard** | `P0` Required | `D2-13` (`#113`) | **Accepted** | Implemented `analytics.ts`, `GET /api/operator/analytics`, `OperatorAnalytics.tsx`; `TEST-52`–`TEST-56` & `TEST-62` pass (`PR #130`, `issue-13_D2-13_green.txt`). |
| **`F-11` Catalog Search & Order Filtering** | `P1` Stretch | `D2-14` (`#114`) | **Tested** | Implemented `orderFilters.ts`, `?q=` catalog search (`products.ts`), `?status=`/`?email=`/`?from=`/`?to=` filters (`orders.ts`, `operatorOrders.ts`), and `Catalog.tsx`/`OperatorOrders.tsx` UI (`TEST-57`–`TEST-59`). |
| **`F-12` Hardening, Responsive & Latency SLA** | `P1` Stretch | `D2-14` (`#114`) | **Tested** | Hardened `operatorAnalytics.ts` generic `500` envelope, verified `< 1000ms` API latency & safe error responses (`TEST-60`) and `375/768/1920px` layout rendering (`TEST-61`). |
| **Traceability, RC `v0.3.0-rc1` & Final PDF** | `P0` | `D2-15`, `D2-16` | **Tested / Exported** | `D2-15` merged (`PR #132`); continuity demo, readiness review & final PDF completed (`D2-16`). |
### C.3 Implemented Workflow Evidence (`F-10`–`F-12`) ✅ *(D2-13 / D2-14)*
- **D2-13 (`#113` `F-10` Operator Sales Analytics Dashboard):**
  - **RED (`13bee4a`):** `server/tests/sprint-3/analytics.unit.test.ts`, `operator-analytics.api.test.ts`, `e2e-sprint3.api.test.ts`, `client/tests/sprint-3/OperatorAnalytics.test.tsx`, `Sprint3AnalyticsE2E.test.tsx` (`issue-13_D2-13_red.txt`).
  - **GREEN (`PR #130`):** Implemented pure `computeAnalyticsSummary` + `parseIsoDateBoundary` (`server/src/domain/analytics.ts`), `GET /api/operator/analytics` (`server/src/routes/operatorAnalytics.ts`), `OperatorAnalytics.tsx`, and `Sales Analytics` operator nav (`Navbar.tsx` + `App.tsx`).
  - **Results (`issue-13_D2-13_green.txt`):** Sprint 3 server (`3 passed`, `5 tests`), Sprint 3 client (`2 passed`, `3 tests`), full `server` (`28 passed | 1 skipped (29)`, `124 passed | 1 todo`), full `client` (`13 passed (13)`, `44 passed | 2 todo`), both builds `exit 0`.
- **D2-14 (`#114` `F-11` Search/Filter & `F-12` Hardening, Responsive & Latency SLA):**
  - **RED (`7e0e583`):** Added `search-filter.api.test.ts`, `performance-sla.api.test.ts`, `SearchFilter.test.tsx`, and `ResponsiveLayout.test.tsx` (server `3 failed | 1 passed (4)`, client `2 failed | 3 passed (5)`, saved in `issue-14_D2-14_red.txt`).
  - **GREEN:** Added shared `parseOrderListFilters` (`server/src/domain/orderFilters.ts`), `?q=` case-insensitive search (`server/src/routes/products.ts`), customer/operator order filter validation (`orders.ts`, `operatorOrders.ts`), sanitized `500` catch in `operatorAnalytics.ts`, and `Catalog.tsx` / `OperatorOrders.tsx` search/filter UI (`client/src/api.ts`).
  - **Results (`issue-14_D2-14_green.txt`):** Sprint 3 server `5 passed (5)` (`9 passed`), Sprint 3 client `4 passed (4)` (`8 passed`), full `server` `30 passed | 1 skipped (31)` (`128 passed | 1 todo`), full `client` `15 passed (15)` (`49 passed | 2 todo`), `tsc` & `vite build` (`967ms`) `exit 0`.
### C.4 Remaining-Work Plan (by 13 December) ✅ *(D2-16)*
All Sprint 3 `P0` (`F-10`) AND `P1` Stretch (`F-11`, `F-12`) features are implemented and verified on `sprint3-staging` (`TEST-52`–`TEST-62` pass). Remaining release-closing actions before the **13 December** deadline:
1. **Merge `D2-16` PR** into `sprint3-staging` after peer review (`@ClemDelGh`).
2. **Merge `sprint3-staging -> main`** and tag **`v0.3.0-rc1`**, triggering Cloud Build / Cloud Run deployment.
3. **Run Manual Post-Deploy Smoke Checks (`E.2`):** Verify `/api/version` matches `v0.3.0-rc1` and test Catalog search, Operator filters, and Sales Analytics live on Cloud Run.
4. **Submit Final Deliverable 2 PDF** to LEB2 alongside the tagged `v0.3.0-rc1` repository.

---

## Part D — Updated Requirements and Traceability ✅
### D.1 SRS, Feature Inventory & System SDS Summary ✅
- Updated `docs/srs.md`, `docs/features.md`, `docs/traceability.md`, and `docs/sprints/plan.md` with stable IDs (`D2-02`), mapped `AC-19`–`AC-38` to `TEST-27`–`TEST-51` (`D2-04`), and verified all Sprint 2 (`F-06`–`F-09`) and Sprint 3 (`F-10`–`F-12`) features against `sprint3-staging` (`f5f3c80`).
- Updated `docs/system-sds.md` (`D2-04`) with Sprint 2 ER diagram (`OrderStatusHistory`), 9 Sprint 2 endpoints, 7×7 transition diagram, and Role & Permission Matrix (§5); post-implementation traceability sync completed in `D2-15` (`issue-04_sts-dod-sds-check.txt`).
### D.2 Complete Traceability Matrix & Coverage Gaps ✅
- Full FR/BR/NFR traceability matrix updated in `docs/traceability.md`:
  - **Sprint 1 (`FR-01`–`FR-07`, `BR-01`–`BR-08`)**: Verified & carried cleanly through Sprint 2 & Sprint 3 regression.
  - **Sprint 2 (`FR-08`–`FR-11`, `BR-09`–`BR-13`)**: Implemented (`F-06`–`F-09`) and verified in `v0.2.0-sprint2` (`823c22b`) and `sprint3-staging` (`f5f3c80`).
  - **Sprint 3 (`FR-12`, `FR-13`, `BR-14`, `NFR-05`, `NFR-06`)**: Implemented (`F-10` analytics, `F-11` search/filter, `F-12` hardening/SLA/responsive UI) and verified on `sprint3-staging` (`f5f3c80`).
- **Coverage Gaps / Notes**:
  - `server`: 1 skipped file (`30 passed | 1 skipped (31)`) and `1 todo` test (`128 passed | 1 todo (129)`), plus `client`: `2 todo` tests (`49 passed | 2 todo (51)`) recorded in `issue-15_rc_server.txt` and `issue-15_rc_client.txt` (all active assertions pass; zero failures).
  - Live GCP `v0.3.0-rc1` deployment awaits `sprint3-staging -> main` release merge (`v0.2.0-sprint2` @ `823c22b` is currently live).

---

## Part E — Integrated Release Candidate ✅ *(manual post-release smoke noted in E.2)*
### E.1 Candidate Build, Regression & GCP Deployment ✅ *(RC verified; v0.3.0-rc1 release PR pending merge)*
- **RC Verification (`sprint3-staging` @ `f5f3c80` on `issue/d2-15-traceability`)**:
  - `server` (`npm test -- --run && npm run build`): **30 passed | 1 skipped (31)** test files, **128 passed | 1 todo (129)** tests; `tsc` exited `0` (`evidence/issue-15_rc_server.txt`).
  - `client` (`npm test -- --run && npm run build`): **15 passed (15)** test files, **49 passed | 2 todo (51)** tests; `tsc && vite build` exited `0` (`dist/ built in 970ms`, `evidence/issue-15_rc_client.txt`).
- **Live GCP Cloud Run Probe (`https://s3c35c9bd-4d7hbszvwq-as.a.run.app`)**:
  - `GET /api/health` → `200 {"status":"ok","service":"TokTickIT API"}`
  - `GET /api/version` → `200 {"commit":"823c22b72caa49c73f623add8f7050f36f129b00"}` (`v0.2.0-sprint2` currently live)
  - `GET /api/ready` → `200 {"status":"ready","db":"connected"}` (Cloud SQL connected)
### E.2 Post-Deployment Checks (MANUAL) & Setup Summary 🟡 *(D2-15 / D2-16)*
- **Setup Summary**: Cloud Run service (`s3c35c9bd-4d7hbszvwq-as.a.run.app`) backed by Cloud SQL PostgreSQL; CI/CD deploys automatically on merge to `main` after release PR `sprint3-staging -> main` (`v0.3.0-rc1`).
- **MANUAL Post-Deployment Checks (`TODO(human)` after `sprint3-staging -> main` merge)**:
  1. Confirm `GET /api/version` returns the `v0.3.0-rc1` merge commit and `GET /api/ready` returns `200 {"status":"ready","db":"connected"}`.
  2. Smoke-test Sprint 2 & Sprint 3 flows in live browser UI: catalog search (`?q=`), order filters, operator analytics dashboard (`/operator/analytics`), payment simulation, and fulfillment transitions.
### E.3 Readiness Review & Completion Plan (13 December) ✅ *(D2-16)*
- **Functional & Quality Readiness:** `F-01`–`F-12` verified across **30 passed | 1 skipped (31)** server test files (`128 passed | 1 todo (129)`), **15 passed (15)** client test files (`49 passed | 2 todo (51)`), clean `tsc` & `vite` builds, `< 1000ms` latency assertions (`TEST-60`), `375px`–`1920px` responsive checks (`TEST-61`), and additive-only Prisma migrations (`NFR-08`).
- **Process Readiness:** Full TDD RED→GREEN audit trail preserved via `--merge` commits, bidirectional requirements traceability complete in `docs/traceability.md`, and Sprint 1 continuity verified (`issue-16_continuity-demo.txt`).
- **Sign-Off & Next Action:** Ready for final `sprint3-staging -> main` release merge (`v0.3.0-rc1`), manual post-deploy UI check (`E.2`), and LEB2 submission by 13 December 2026.

---

## Contribution Table ✅
| Issue | Title | Author | Reviewer | Notes / PR |
|---|---|---|---|---|
| D2-01 | Repo audit, baseline freeze & Deliverable 2 setup | Cl (`@ClemDelGh`) | Ba (`@ShrekIsLife1`) | Audit on `main` (`e4749bb`), created `sprint2-staging`, ran baseline Vitest suites; reviewed & merged via PR `#118`. |
| D2-02 | Change/defect register & requirements refresh | Ba (`@ShrekIsLife1`) | Cl (`@ClemDelGh`) | Created `docs/change-register.md` (Lab 5/6/7 + `CR-01`–`CR-06`); synced `srs.md`, `features.md`, `traceability.md`, `plan.md` (`NFR-07`, `NFR-08`, `FR-11` `UNPAID/PAID/FAILED`, `BR-09`–`BR-14`); updated `PDF_DRAFT.md` Parts A.3–A.5 & D.1. |
| D2-03 | Sprint 2 contracts & data/state model (`F-06`–`F-09`) | Cl (`@ClemDelGh`) | Ba (`@ShrekIsLife1`) | Authored `F-06`–`F-09` contracts (`AC-19`–`AC-38`) and 7×7 `data-and-state-model.md` under `docs/sprints/sprint-2/`; updated `PDF_DRAFT.md` Part B.1 & B.3; reviewed & merged via PR `#120`. |
| D2-04 | Sprint 2 STS, Definition of Done & SDS permission matrix | Ba (`@ShrekIsLife1`) | Cl (`@ClemDelGh`) | Authored `docs/sprints/sprint-2/sts.md` (`TEST-27`–`TEST-51`), `definition-of-done.md`, updated `docs/system-sds.md` ER/routes/permission matrix, mapped `AC-19`–`AC-38` in `docs/traceability.md`, and updated `PDF_DRAFT.md` Part B.2, B.3, B.5, D.1. |
| D2-05 | Migration & order state machine (TDD) | Cl (`@ClemDelGh`) | Ba (`@ShrekIsLife1`) | Additive migration `20261210000000_sprint2_lifecycle` + backfill + `orderStateMachine.ts` (`TEST-27`, `TEST-28`); RED `bb8d6e7` → GREEN `a467467`; reviewed & merged via PR `#122`. |
| D2-06 | `F-06` Operator catalog management (API + UI, TDD) | Ba (`@ShrekIsLife1`) | Cl (`@ClemDelGh`) | Implemented `GET/POST/PATCH /api/operator/products` (`productValidation.ts`, `operatorProducts.ts`), `OperatorCatalog.tsx`, and `Manage Products` UI nav; RED `17773a8` → GREEN `e8c27c5` (`PR #123`). |
| D2-07 | `F-07` Reject/cancel order with stock restoration (TDD) | Cl (`@ClemDelGh`) | Ba (`@ShrekIsLife1`) | Implemented `/cancel`, `/reject`, conditional `/accept` + stock rollback & `OrderStatusHistory`, `OrderDetail.tsx` & `OperatorOrders.tsx` UI; RED `02719ff` → GREEN `ea8d444` (`PR #124`, `7437134`). |
| D2-08 | `F-08` Fulfillment lifecycle (API + UI, TDD) | Ba (`@ShrekIsLife1`) | Cl (`@ClemDelGh`) | Implemented `/prepare`, `/ready`, `/complete` (`PAID` check), active queue `?scope=active`, chronological `statusHistory` timeline, and operator next-action UI; RED `50e8580` → GREEN `f58a82f` (`PR #125`, `560aea1`). |
| D2-09 | `F-09` Simulated payment status (API + UI, TDD) | Cl (`@ClemDelGh`) | Ba (`@ShrekIsLife1`) | Implemented `POST /api/orders/:id/pay` (`SUCCESS|FAIL`), retry flow, Digital Counter Receipt in `OrderDetail.tsx`, and payment badge in `OperatorOrders.tsx`; RED `418b857` → GREEN `13c2111` (`PR #126`, `1a4beaf`). |
| D2-10 | Security matrix, E2E suites & Sprint 2 completion | Ba (`@ShrekIsLife1`) | Cl (`@ClemDelGh`) | Authored `TEST-49` (`authorization-s2.api.test.ts`), `TEST-50` (`e2e-sprint2.api.test.ts`), `TEST-51` (`Sprint2WorkflowE2E.test.tsx`), hardened `orders.ts` & `operatorOrders.ts` error/ID handling, populated `PDF_DRAFT.md` `B.4`/`B.5`/`B.8`, and captured full regression (`issue-10_D2-10_regression.txt`, `PR #127`). |
| D2-11 | Sprint 2 release to `main` (`v0.2.0-sprint2`) | Cl (`@ClemDelGh`) | Ba (`@ShrekIsLife1`) | Resolved CI `TEST-25` flake, merged `sprint2-staging -> main` (`823c22b`, `PR #128`), tagged `v0.2.0-sprint2`, and verified green CI run `48504815098`. |
| D2-12 | Sprint 3 contracts, STS & DoD (`F-10`–`F-12`) | Ba (`@ShrekIsLife1`) | Cl (`@ClemDelGh`) | Authored `F-10`–`F-12` contracts (`AC-39`–`AC-48`), `sts.md` (`TEST-52`–`TEST-62`), `definition-of-done.md`, `status.md` under `docs/sprints/sprint-3/`, and populated `PDF_DRAFT.md` Part C.1–C.2 (`PR #129`). |
| D2-13 | `F-10` Operator order & sales summaries (TDD) | Cl (`@ClemDelGh`) | Ba (`@ShrekIsLife1`) | Implemented `analytics.ts`, `GET /api/operator/analytics`, `OperatorAnalytics.tsx`, `Sales Analytics` nav (`TEST-52`–`TEST-56`, `TEST-62`); RED `13bee4a` → GREEN + full regression (`issue-13_D2-13_green.txt`, `PR #130`). |
| D2-14 | `F-11` Search/filter & `F-12` Hardening (Stretch P1, TDD) | Ba (`@ShrekIsLife1`) | Cl (`@ClemDelGh`) | Implemented `orderFilters.ts`, `?q=` & `?status=`/`?email=`/`?from=`/`?to=` filters, `Catalog.tsx`/`OperatorOrders.tsx` UI, `operatorAnalytics.ts` `500` sanitization, `<1000ms` latency & `375/768/1920px` checks (`TEST-57`–`TEST-61`); RED `7e0e583` → GREEN + full regression (`issue-14_D2-14_green.txt`). |
| D2-15 | RC Verification, Traceability & Parts D/E | Cl (`@ClemDelGh`) | Ba (`@ShrekIsLife1`) | Ran full RC server (`30/31` files, `128/129` tests) & client (`15/15` files, `49/51` tests) suites + builds (`issue-15_rc_server.txt`, `issue-15_rc_client.txt`), probed live GCP (`823c22b` ready), updated `docs/traceability.md` & `PDF_DRAFT.md` Parts D/E (`PR #132`). |
| D2-16 | Continuity demo, evidence pack & final PDF | Ba (`@ShrekIsLife1`) | Cl (`@ClemDelGh`) | Executed Sprint 1 continuity E2E & Cloud Run probe (`issue-16_continuity-demo.txt`), completed `PDF_DRAFT.md` (Front Page, Navigation, Version Table, `A.2`, `B.7`, `C.4`, `E.3`), and compiled self-contained `Deliverable-2-Final.pdf`. |

## AI-Use Declaration ✅
| Issue | Tool | Task | Human Verification |
|---|---|---|---|
| D2-01 | Antigravity | Audited repo docs vs code, created corrected 16-issue Deliverable 2 plan + `PDF_DRAFT.md`, ran baseline tests. | Cl & Ba verify test counts and drift table. |
| D2-02 | Antigravity | Compiled `docs/change-register.md` from verified Lab 5/6 PRs & `audit.md`, synchronized `FR-01`–`FR-13`, `BR-01`–`BR-14`, `NFR-01`–`NFR-08` across SRS/features/traceability/plan, updated `PDF_DRAFT.md`, and verified ID consistency + regression suites (`issue-02_requirements-sync-check.txt`). | Ba & Cl verify every requirement ID, PR reference, and baseline revision against Sprint 1 & Lab 6 evidence. |
| D2-03 | Antigravity | Drafted `F-06`–`F-09` contracts (`AC-19`–`AC-38`) and `data-and-state-model.md` aligned with `D2-02` SRS/BRs and updated `PDF_DRAFT.md` Part B.1. | Ba & Cl review every endpoint, error code, transition pair, and AC before implementation starts. |
| D2-04 | Antigravity | Authored Sprint 2 `sts.md` (`TEST-27`–`TEST-51`) & `definition-of-done.md`, updated `docs/system-sds.md` permission matrix/ER/endpoints and `docs/traceability.md` `AC-19`–`AC-38` mappings, updated `PDF_DRAFT.md`, and ran automated consistency checks (`issue-04_sts-dod-sds-check.txt`). | Ba & Cl verify 100% `AC-19`–`AC-38` coverage, permission matrix parity with `F-06`–`F-09` contracts, and readiness for `D2-05` TDD. |
| D2-05 | Antigravity | Wrote RED `TEST-27`/`TEST-28` tests (`bb8d6e7`), additive Prisma migration + backfill (`NFR-08`), and pure `orderStateMachine.ts`, ran full regression & builds (`issue-05_D2-05_green.txt`). | Ba reviews additive SQL, 7×7 transition rules (`BR-12`, `BR-13`), and RED→GREEN commit order. |
| D2-06 | Antigravity | Authored RED `TEST-29`–`TEST-34` API/UI tests (`17773a8`), shared `validateProductInput` & `operatorProducts.ts` routes, `OperatorCatalog.tsx` + `api.ts` helpers, updated `PDF_DRAFT.md`, and ran full regression & builds (`issue-06_D2-06_green.txt`). | Ba & Cl verify RED→GREEN TDD commits, `BR-04` price-snapshot preservation, `409` duplicate `lower(name)` handling, and full build outputs. |
| D2-07 | Antigravity | Wrote RED `TEST-35`–`TEST-39` tests (`02719ff`), transactional `/cancel`, `/reject`, conditional `/accept` + UI dialogs (`OrderDetail.tsx`, `OperatorOrders.tsx`), ran full suites & builds (`issue-07_D2-07_green.txt`). | Ba reviews atomic stock restoration, `Promise.all` race guard, and RED→GREEN commit order. |
| D2-08 | Antigravity | Authored RED `TEST-40`–`TEST-43` API/UI tests (`50e8580`), transactional `/prepare`, `/ready`, `/complete` handlers, `OrderStatusHistory` API & read-only timeline UI, single-action operator queue UI, updated `PDF_DRAFT.md`, and ran full regression & builds (`issue-08_D2-08_green.txt`). | Ba verifies conditional `WHERE status` + `paymentStatus = 'PAID'` guards, Sprint 1 queue compatibility, and RED→GREEN commit order. |
| D2-09 | Antigravity | Wrote RED `TEST-44`–`TEST-48` tests (`418b857`), transactional `POST /api/orders/:id/pay` (`SIM-...`), and Pay simulator + Counter Receipt UI, ran full server suite & builds (`issue-09_D2-09_green.txt`). | Ba reviews double-pay `409` guard, server-total enforcement, and RED→GREEN commit order. |
| D2-10 | Antigravity | Audited Sprint 2 endpoints for `NFR-01`/`NFR-07` leaks, hardened integer `productId` pre-checks & generic `500` envelopes, authored `TEST-49`–`TEST-51` permission matrix + API/UI E2E tests, ran full suites & builds, and populated `PDF_DRAFT.md` `B.4`–`B.8`. | Ba & Cl verify 100% `AC-19`–`AC-38` (`TEST-27`–`TEST-51`) coverage and release readiness for `D2-11`. |
| D2-12 | Antigravity | Authored Sprint 3 `F-10`–`F-12` contracts (`AC-39`–`AC-48`), `sts.md` (`TEST-52`–`TEST-62`), `definition-of-done.md`, `status.md`, updated `PDF_DRAFT.md` Part C.1–C.2, and verified ID/link consistency (`issue-12_sprint3-contracts-check.txt`). | Ba & Cl verify `AC-39`–`AC-48` contracts, integer satang analytics rules (`BR-14`), `P0` vs `P1` scope, and readiness for `D2-13` TDD. |
| D2-13 | Antigravity | Authored RED `TEST-52`–`TEST-56`/`TEST-62` analytics tests (`13bee4a`), `analytics.ts`, `GET /api/operator/analytics`, `OperatorAnalytics.tsx` + `Navbar.tsx` nav, and ran full RC regression (`issue-13_D2-13_green.txt`). | Cl & Ba verify RED→GREEN TDD order, satang aggregation logic (`BR-14`), and `OPERATOR`-only access (`BR-08`). |
| D2-14 | Antigravity | Wrote RED `TEST-57`–`TEST-61` tests (`7e0e583`), shared `orderFilters.ts`, `?q=` catalog search, customer/operator order filters, `operatorAnalytics.ts` `500` error sanitization, `Catalog.tsx`/`OperatorOrders.tsx` UI, and ran full regression + builds (`issue-14_D2-14_green.txt`). | Ba & Cl verify RED→GREEN TDD order, `BR-05` customer scoping, uniform JSON errors (`NFR-07`), `<1000ms` latency (`NFR-05`), and responsive grids (`NFR-06`). |
| D2-15 | Antigravity | Executed full RC server & client test suites + production builds (`issue-15_rc_server.txt`, `issue-15_rc_client.txt`), probed live Cloud Run `/api/health`, `/api/version`, `/api/ready`, and updated `docs/traceability.md` + `PDF_DRAFT.md` Parts D & E. | Cl & Ba verify traceability statuses match actual test files/counts and perform manual post-deploy checks after `sprint3-staging -> main` merge. |
| D2-16 | Antigravity | Executed Sprint 1 continuity E2E & Cloud Run checks (`issue-16_continuity-demo.txt`), completed `PDF_DRAFT.md` (`A.2`, `B.7`, `C.4`, `E.3`, Front/Version/Navigation/Contribution tables), and generated `Deliverable-2-Final.pdf`. | Ba & Cl review assembled PDF layout, page numbers, evidence completeness, and remaining post-merge smoke steps before LEB2 upload. |
