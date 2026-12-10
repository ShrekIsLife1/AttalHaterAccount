# UniMerch — Change, Defect & Baseline Revision Register

**Project:** UniMerch Campus Store (Theme 4 — E-Commerce / Ordering System)  
**Course:** CPE 334 — Introduction to Software Engineering in the Age of AI Agents  
**Issue:** `D2-02` (`#102`) · **Author:** Ba (`@ShrekIsLife1`) · **Reviewer:** Cl (`@ClemDelGh`)  
**Audited Baseline:** `main` @ `e4749bb` (Sprint 1 freeze tag `v0.1.0-sprint1` = `b011f66`; Lab 6 release PR `#99`)  
**Status:** Active Deliverable 2 Baseline (`2026-12-10`)

---

## 1. Status of Lab 5, Lab 6, and Lab 7 Findings

### 1.1 Lab 5 Findings & Operational Changes (Cloud Deployment & CI/CD)

Lab 5 (`#16`–`#25`, documented in `docs/labs/lab05/deployment.md` and `docs/labs/lab05/tests.md`, merged via `lab5-staging` PR `#54`/`#55` and stabilized to `e48e549`) introduced containerization, externalized configuration, CI/CD merge gates, and GCP operational controls without altering Sprint 1 functional contracts (`F-01`–`F-05`):

| ID | Category | Finding / Change Description | Resolution / Verification | Current Status |
|---|---|---|---|---|
| **L5-01** | Config & Security (`#17`) | Environment settings externalized (`DATABASE_URL`, `SESSION_SECRET`, `SEED_PASSWORD`, `CORS_ORIGIN`, `PORT`, `GIT_SHA`, `MAX_QTY_PER_LINE`); production rejects missing or insecure default `SESSION_SECRET`/`SEED_PASSWORD`. | Verified by `server/tests/lab5/config.unit.test.ts`, `env-example.test.ts`, `seed-config.test.ts` (`TEST-L5-01`..`04`, `TEST-L5-09`). | **Resolved** |
| **L5-02** | Probes & Sessions (`#17`, `#18`) | Added `/api/health`, `/api/ready` (`SELECT 1`), `/api/version` (`GIT_SHA`), and PostgreSQL-backed session persistence across restarts. | Verified by `health.api.test.ts`, `version.api.test.ts`, `session-persistence.api.test.ts` (`TEST-L5-05`..`08`). | **Resolved** |
| **L5-03** | CI/CD & Merge Gate (`#19`, `#21`, `#22`) | Added unified non-root Dockerfile (`USER node`), `ci-docker.yml` (`test-and-docker`), branch protection, keyless WIF deployment, immutable `@sha256` digest pinning, `s3c35c9bd-migrate --wait`, and post-deploy `smoke_test.py`. | Verified across `TEST-L5-10`..`42` and PR `#97` (`setup-node` bump). Note: deploy workflow hardening commits (`3cc5b28`..`e48e549`) fixed cookie auth in `smoke_test.py` and Secret Manager flag updates. | **Resolved** |
| **L5-04** | Cost Control & Live DB Pause (`#24`, `D2-01`) | Cloud SQL `s3c35c9bd-pg` is stopped (`activation-policy=NEVER`) between sessions for course quota/cost control; `D2-01` audit recorded live `/api/ready` returning `503` and `/api/version` still showing `548ff0e`. | Expected operational pause (`TEST-L5-50`); will resume and re-verify during Sprint 2 (`D2-11`) & RC (`D2-15`) GCP deployments. | **Operational / Tracked** |

### 1.2 Lab 6 Findings — Received Defects on UniMerch (`#83`–`#86`)

During Lab 6 independent UAT (executed by Team 2 — Ari `@ciiraak` & Mathys against UniMerch `548ff0e` Rev 1), all 5 scripted UAT cases (`UAT-01`–`UAT-05`) passed, and **4 Minor exploratory defects** were reported (`#83`–`#86`). All 4 were reproduced (`EV-C-02`), accepted in `L6-08` (`PR #91`), fixed via TDD RED→GREEN sub-issues (`#87`–`#90`, `PRs #92`–`#95`), and released to `main` via `PR #99` (`e4749bb`):

| Defect ID | Regression Issue / PR | Affected Module & Symptom | Root Cause & Implemented Fix (RED → GREEN) | Linked Req / NFR | Status |
|---|---|---|---|---|---|
| **#83 (`UAT-DEF-01`)** | `#87` / PR `#94` (`db654be`) | **Place Order Confirmation UI (`client/src/App.tsx`):** `data-testid="order-confirmation-banner"` was unreachable after checkout. | `onOrderCreated` switched `activeTab` immediately to `"my-orders"`, unmounting `<Checkout />`. Removed premature tab switch so `<Checkout />` remains mounted on success (`RED: 0263d29` in `WorkflowE2E.test.tsx`). | `F-03` | **Closed & Merged (`e4749bb`)** |
| **#84 (`UAT-DEF-02`)** | `#88` / PR `#92` (`2aad47f`) | **Order ID Route Validation (`orders.ts`, `operatorOrders.ts`):** `1.5` silently truncated to `#1` (`200 OK`, mutating `#1` on `PATCH`), `0`/`-1` returned `404`, and `1e30`/`Infinity` threw Prisma `500` stack trace. | Replaced naive `isNaN(Number(id))` with shared `parsePositiveIntId(raw)` in `server/src/domain/parseId.ts` returning `400 Invalid order ID` (`RED: 64c5b7f` in `order-id-validation.api.test.ts`). | `F-04`, `F-05`, **`NFR-07`** | **Closed & Merged (`e4749bb`)** |
| **#85 (`UAT-DEF-03`)** | `#89` / PR `#95` (`2e3d670`) | **Cart Quantity Stock Clamp (`Catalog.tsx`, `App.tsx`, `Checkout.tsx`):** UI allowed selecting/incrementing up to `10` ignoring `product.stockQuantity < 10`. | Clamped quantity selectors, cart add/update helpers, and Checkout `+` button to `Math.min(10, product.stockQuantity)` (`RED: 35aecf7` in `Catalog.test.tsx` & `Checkout.test.tsx`). | `F-02`, `F-03`, `BR-02`, `BR-03` | **Closed & Merged (`e4749bb`)** |
| **#86 (`UAT-DEF-04`)** | `#90` / PR `#93` (`e9e330b`) | **Operator Currency Formatting (`OperatorOrders.tsx`):** Rendered `1,500.00 THB` via local helper instead of `฿1,500.00`. | Removed local `formatPrice` and reused shared `formatTHB(order.totalMinor)` from `client/src/api.ts` (`RED: 061bbaa` in `OperatorOrders.test.tsx`). | `F-05`, `BR-01` | **Closed & Merged (`e4749bb`)** |

### 1.3 Lab 6 Outgoing UAT on Partner App (MoneyLogger, External Reference)

- **Scope:** Team 1 (`Ba` & `Cl`) executed `UAT-01`–`UAT-05` (`PASS`) plus exploratory contract checks on Team 2's MoneyLogger (`Matos07/group_project_ari_mathys` @ `5398aff`), filing 4 Minor defects (`#73` invalid calendar date `2026-02-30`, `#74` `allocations: [null]` HTTP 500, `#75` swallowed `400 INVALID_DATE_RANGE` alert, `#76` missing future-date guard on `/opening-balance`).
- **Resolution:** Partner team resolved `#73`–`#76` (`v0.1.1-sprint1-fix`, `d26a146`), Team 1 completed independent retest (`L6-12` PR `#98`), and issued an **Accepted** final decision (`L6-13`, `PR #100`).

### 1.4 Lab 7 Findings Status

- **Status:** **Not Applicable / None in Repository.** No separate Lab 7 artifact or issue set exists in `ShrekIsLife1/AttalHaterAccount`; all post-Lab 5/Lab 6 operational hardening and defect remediations (`e4749bb`) roll directly into Project Deliverable 2 (`D2-01`–`D2-16`).

---

## 2. Approved Baseline Revisions (Deliverable 1 → Deliverable 2)

These revisions were identified during the `D2-01` audit (`docs/project-deliverable-2/audit.md`) and approved in `D2-02` to eliminate numbering drift while preserving backward traceability with delivered Sprint 1 (`v0.1.0-sprint1`) and Lab 6 (`e4749bb`) artifacts:

| Revision ID | Affected Files | Baseline State (`v0.1.0-sprint1`) | Approved Deliverable 2 Revision | Rationale & Impact | Target Delivery |
|---|---|---|---|---|---|
| **CR-01** | Repo structure | Deliverable 1 used `docs/deliverable-1/`; Lab 5 already occupied `docs/deliverable-2/`. | Store all Project Deliverable 2 plans, evidence, and living draft under `docs/project-deliverable-2/`. | Prevents path collision and preserves Lab 5 evidence intact. | `D2-01` (done) |
| **CR-02** | `docs/srs.md`, `docs/features.md`, `docs/traceability.md` | Canonical `FR-01`–`FR-13` and `BR-01`–`BR-08` IDs in `srs.md` drifted against older Sprint 1 groupings in `features.md` and `traceability.md` (e.g., `FR-11` meant Simulated Payment in `srs.md` vs Operator Catalog in `traceability.md`). | Adopt `docs/srs.md` `FR-01`–`FR-13` & `BR-01`–`BR-08` ordering as canonical across `features.md` and `traceability.md`; add explicit `BR-09`–`BR-14` for Sprint 2 & Sprint 3 rules. | Eliminates cross-document ambiguity before authoring Sprint 2/3 contracts and tests. | `D2-02` (done) |
| **CR-03** | `docs/srs.md`, `docs/traceability.md` | Only `NFR-01`–`NFR-04` (S1) and `NFR-05`–`NFR-06` (S3) existed; uniform error safety (`#84`) and migration safety had no formal NFR IDs. | Preserve `NFR-01`–`NFR-06` unchanged; formally add **`NFR-07`** (Uniform Safe Error Envelope & Strict ID Validation) and **`NFR-08`** (Additive Migration & Backward-Compatible Schema Safety). | Anchors Lab 6 `#84` hardening and Sprint 2 Prisma schema expansions (`D2-05`) to verifiable requirements. | `D2-02` (done) |
| **CR-04** | `docs/srs.md`, `docs/features.md` | `srs.md` `FR-11` specified `PENDING -> PAID`; `F-09` omitted explicit failure/retry states. | Standardize **`FR-11`** (`F-09`) payment status lifecycle to **`UNPAID` (default), `PAID`, `FAILED`** (with `FAILED -> PAID` retry) plus synthetic payment reference and digital counter receipt. | Matches `D2-01` audit & removes ambiguity between order status (`PLACED`, etc.) and payment status (`UNPAID`). | `D2-02` / `D2-03` / `D2-09` |
| **CR-05** | `docs/features.md`, `docs/traceability.md` | Sprint 1 ended at `AC-18` in `features.md` & `traceability.md` while legacy `sts.md` referenced `AC-19`/`AC-20` on E2E tests `TEST-24..26`. | Lock **`AC-01`–`AC-18`** as the verified Sprint 1 baseline (`TEST-01`–`TEST-26` + Lab 6 `#83`–`#86` regression tests); reserve **`AC-19+`** strictly for Sprint 2 (`F-06`–`F-09`) and subsequent IDs for Sprint 3 (`F-10`–`F-12`). | Prevents AC numbering collisions in Sprint 2 STS (`D2-04`) and Traceability (`D2-15`). | `D2-02` / `D2-04` / `D2-12` |
| **CR-06** | `docs/sprints/plan.md`, `docs/srs.md`, `docs/features.md`, `docs/traceability.md` | `plan.md` & `srs.md` assumed a Playwright `e2e/` suite and treated all Sprint 3 items equally. | Align automated E2E runner documentation with the actual Vitest + Supertest (`server/tests/`) and Vitest + RTL (`client/tests/`) stack; prioritize **`F-10` (Summaries)** as required P0 Sprint 3 workflow (`D2-13`), marking `F-11` & `F-12` as `[STRETCH P1]` (`D2-14` / `D2-16` if time-boxed). | Reflects reality of `e4749bb` codebase and ensures feasible high-quality delivery by 13 Dec 2026. | `D2-02` / `D2-13` / `D2-16` |
