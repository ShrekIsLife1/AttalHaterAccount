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
| **Part A — UAT Preparation and Handoff (T1 Product Team)** | `⬜` | `F-01`–`F-05`, `AC-01`–`AC-18`, `EV-A-01` | 🟡 |
| **Part B — Independent Execution on Partner App (T1 UAT Team)** | `⬜` | `⬜` | ⬜ |
| **Part C — Defect Reporting and Triage** | `⬜` | `⬜` | ⬜ |
| **Part D — Resolution, RED/GREEN, Redeploy, Retest & Decision** | `⬜` | `⬜` | ⬜ |
| **Contributions, AI Use, Limitations & Appendices** | `⬜` | `⬜` | ⬜ |

---

## Version Table 🟡 (L6-01)

| Milestone | Git Tag / Commit | Deployed Revision / URL | Notes |
|---|---|---|---|
| **Sprint 1 Baseline** | `v0.1.0-sprint1` (`b011f66ff4a5dd891d441ba54d8089769c84af27`) | — (local/pre-GCP) | Original Sprint 1 feature & contract freeze (`F-01`–`F-05`, `AC-01`–`AC-18`). |
| **Tested Baseline Release (Lab 5 GCP)** | `main` @ `e48e549df7afce0e64e42ab61fab44f9fbf67876` | `https://s3c35c9bd-4d7hbszvwq-as.a.run.app` · Revision: `⬜ TODO(human)` | Newer than `v0.1.0-sprint1` due to Lab 5 containerization, CI/CD, and smoke-test scripts; **Sprint 1 functional scope and contracts are unchanged**. Verified via `GET /api/version` (`EV-A-01`). |
| **Defective Commit(s)** | *None yet (pending T2 UAT)* | — | — |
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

### A.3 UAT Case Suite ⬜ (L6-02)
*Pending L6-02 (`docs/lab6/uat-cases.md`).*

### A.4 Safe Handoff Package ⬜ (L6-03)
*Pending L6-03 (`docs/lab6/handoff.md`).*

### A.5 Handoff Exchange & Readiness Confirmation ⬜ (L6-04)
*Pending L6-04 (Gate G1).*

---

## Part B — Independent Execution of Partner's Sprint 1 (UAT Team: T1) ⬜

- **Partner Product:** Money Logger (`https://github.com/Matos07/group_project_ari_mathys`)
- **Partner Product Team:** Ari (`69540460006`) & Mathys (`69540460017`)
- **Tested Release / URL:** `⬜ TODO(human): record from partner handoff / execution`
- **Execution Log (L6-05, L6-06):** *Pending manual execution by Cl & Ba.*

---

## Part C — Defect Reporting and Triage ⬜

### C.1 Outgoing Defect Reports (T1 → T2) ⬜ (L6-07)
*Pending L6-05 / L6-06 execution.*

### C.2 Received Findings Triage (on UniMerch) ⬜ (L6-08)
*Pending partner's L6-07 (Gate G2).*

---

## Part D — Resolution, RED/GREEN, Redeploy, Retest & Decision ⬜

### D.1 Accepted-Defect Chain (L6-09, L6-10, L6-11) or Controlled Exercise (L6-14) ⬜
*Pending triage (L6-08).*

### D.2 Independent Retest of Partner's Corrections ⬜ (L6-12)
*Pending partner's fixes (Gate G3).*

### D.3 Final UAT Acceptance Decision (on Partner's Money Logger) ⬜ (L6-13)
*Pending L6-12.*

---

## Contribution Table 🟡 (Updated per Issue)

| Issue | Title | Author | Reviewer | Pair Work / Notes |
|---|---|---|---|---|
| L6-01 (#56) | Freeze Sprint 1 baseline, version table and scope | Cl (`@ClemDelGh`) | Ba (`@ShrekIsLife1`) | Baseline probes & `PDF_DRAFT.md` initialized; Ba verifies external reachability & reviews PR. |
| L6-02 (#57) | Write UAT case suite | Ba | Cl | Pending |
| L6-03 (#58) | Safe handoff package | Cl | Ba | Pending |
| L6-04 (#59) | Handoff exchange (G1) | Ba | Cl | Pending |
| L6-05 (#60) | UAT execution part 1 (Money Logger) | Cl | Ba | Pending |
| L6-06 (#61) | UAT execution part 2 (Money Logger) | Ba | Cl | Pending |
| L6-07 (#62) | Outgoing defect reports | Cl | Ba | Pending |
| L6-08 (#63) | Triage of received findings | Ba | Cl | Pending |
| L6-09 (#64) | RED reproducing test | Alternating | Teammate | Pending |
| L6-10 (#65) | GREEN fix + regression + PR | Alternating | Teammate | Pending |
| L6-11 (#66) | Release to main, deploy, smoke checks | Ba | Cl | Pending |
| L6-12 (#67) | Independent retest of partner corrections | Cl | Ba | Pending |
| L6-13 (#68) | Final UAT acceptance decision | Ba | Cl | Pending |
| L6-14 (#69) | Controlled defect exercise (conditional) | Ba | Cl | Pending |
| L6-15 (#70) | Contributions, AI use, limitations, final PDF | Cl | Ba | Pending |

---

## AI-Use Declaration 🟡 (Updated per Issue)

| Issue | Tool | Task | Human Verification |
|---|---|---|---|
| L6-01 (#56) | Antigravity | Created Lab 6 GitHub issues/labels/Kanban items, captured live `/api/version` & `/api/ready` probes (`EV-A-01`), initialized `docs/lab6/PDF_DRAFT.md` Front Page, Version Table, and Part A scope/baseline. | Cl & Ba verify Cloud Run revision name, external URL reachability, and browser screenshot (`EV-A-02`). |

---

## Known Limitations & Unresolved Dependencies ⬜

*To be updated as issues progress.*

---

## Appendices ⬜

*To be populated with UAT cases, contract excerpts, triage records, test excerpts, and acceptance record.*
