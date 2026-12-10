# D2-01 — Repository Audit & Baseline Freeze

**Captured at (UTC+7):** 2026-12-10 12:36 +07:00
**Author:** Cl (`@ClemDelGh`) · **Reviewer:** Ba (`@ShrekIsLife1`)
**Audited Branch / Commit:** `main` @ `e4749bb`

---

## 1. Version & Deployment Alignment

| Artifact | Tag / Commit | Live Status | Match Verdict |
|---|---|---|---|
| Accepted Sprint 1 Baseline | `v0.1.0-sprint1` (`b011f66`) | — | Frozen Sprint 1 functional baseline |
| `main` HEAD (Lab 5 + Lab 6 fixes) | `e4749bb` (includes PR #92–#99) | `https://s3c35c9bd-4d7hbszvwq-as.a.run.app` | **Mismatch on live DB:** `/api/version` reports `548ff0e`; `/api/ready` returns `503` (Cloud SQL paused post-Lab 6) |
| `sprint2-staging` | Created from `main` @ `e4749bb` | Not deployed | Clean starting branch for Deliverable 2 |

---

## 2. Baseline Test Run on `main` (`e4749bb`)

| Suite | Command | Result | Evidence |
|---|---|---|---|
| **Server** (Vitest + Supertest) | `cd server && npm test -- --run` | **17 passed \| 1 skipped (18)** · **89 passed \| 1 todo (90)** *(skipped/todo = pre-existing Lab 1 `categories.test.ts`)* | `issue-01_baseline_server-tests.txt` |
| **Client** (Vitest + RTL) | `cd client && npm test -- --run` | **7 passed (7)** · **30 passed \| 2 todo (32)** *(todos = pre-existing Lab 1 `App.test.tsx`)* | `issue-01_baseline_client-tests.txt` |
| **E2E** (Playwright) | — | **Not configured** (no `e2e/` folder in repo; E2E journeys live in `WorkflowE2E.test.tsx` & `e2e-workflow.api.test.ts`) | — |

---

## 3. Docs vs. Code Drift & ID Reconciliation

| Area | Repo Docs (`srs.md` / `features.md` / `plan.md`) | Real Code / Current Plan | Resolution Target |
|---|---|---|---|
| **Deliverable Folder** | `docs/deliverable-2/` already holds Lab 5 | Project Deliverable 2 uses `docs/project-deliverable-2/` | `D2-01` (done) |
| **NFR Numbering** | `NFR-03` = Seed idempotence (S1), `NFR-05` = Latency (S3), `NFR-06` = Responsive 375–1920px (S3) | Keep `NFR-01`..`NFR-06` unchanged; add `NFR-07` (uniform error body) & `NFR-08` (migration safety) | `D2-02` |
| **FR-11 Payment Status** | `srs.md` says `PENDING -> PAID` | Use `UNPAID` (default), `PAID`, `FAILED` for clarity | `D2-02` |
| **AC Numbering** | `features.md` Sprint 1 stops at `AC-18` (26 `TEST`s) | Sprint 2 AC start at `AC-19` (or documented offset) | `D2-02` / `D2-03` |
| **F-09 Receipt** | `plan.md` mentions "Simulated Payment & Digital Counter Receipt" | Include simulated receipt reference & payment badge in `F-09` contract | `D2-03` |
| **Playwright `e2e/`** | `plan.md` mentions Playwright responsive harness | No `e2e/` folder exists; use Vitest RTL/Supertest or add Playwright in Sprint 2/3 | `D2-10` / `D2-13` |

---

## 4. Sprint 2 & Sprint 3 Feature Status in Code (`e4749bb`)

| Feature | Sprint | Code Status | Evidence |
|---|---|---|---|
| `F-01`..`F-05` | Sprint 1 | **Implemented & Tested** (+ Lab 6 fixes `#83`–`#86`) | `server/src/routes/*`, `client/src/components/*` |
| `F-06` Operator Catalog Management | Sprint 2 | **Not Started** | Only `GET /api/products` exists |
| `F-07` Reject / Cancel with Stock Rollback | Sprint 2 | **Not Started** | Only `PLACED -> ACCEPTED` exists |
| `F-08` Extended Fulfillment Lifecycle | Sprint 2 | **Not Started** | Only `PLACED`, `ACCEPTED` statuses exist |
| `F-09` Simulated Payment | Sprint 2 | **Not Started** | No `paymentStatus` field in `schema.prisma` |
| `F-10` Order & Sales Summaries | Sprint 3 | **Not Started** | No summary route or screen |
| `F-11` Search & Filter | Sprint 3 | **Not Started** | — |
| `F-12` Hardening & Responsive | Sprint 3 | **Not Started** | — |
