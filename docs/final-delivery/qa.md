# Quality Assurance Pack — Final Delivery (`v1.0.0`)

## 1. Independent UAT Re-Test Sheet (MANUAL)

> **Instructions:** Partner team (`Ar/Ma`) or independent testers execute these cases on the **final deployed** `v1.0.0` URL and fill `Tester`, `Version`, `Actual`, and `Result` (`PASS` / `FAIL`). Cases touching Sprint 2/3 journeys are marked **Re-test required**.

| Case | Journey / Title | Tester | Version | Expected | Actual | Result |
|---|---|---|---|---|---|---|
| **UAT-01** | Multi-Item Order Placement with Server Pricing Verification *(Re-test required)* | ⬜ TODO(human) | ⬜ | `201 Created`, server price snapshot, stock decremented, confirmation banner | ⬜ TODO(human) | ⬜ TODO(human) |
| **UAT-02** | Input Boundaries, Zero-Stock & Inactive Item Protection *(Re-test required)* | ⬜ TODO(human) | ⬜ | Quantity clamped `1..min(10, stock)`, inactive/overstock rejected `400` | ⬜ TODO(human) | ⬜ TODO(human) |
| **UAT-03** | Order Ownership Isolation & Role Segregation *(Re-test required)* | ⬜ TODO(human) | ⬜ | Other customer's order -> `404`; `CUSTOMER` on operator route -> `403` | ⬜ TODO(human) | ⬜ TODO(human) |
| **UAT-04** | Order State Machine, Duplicate-Accept Guard & Persistence *(Re-test required)* | ⬜ TODO(human) | ⬜ | Invalid transition -> `409`; reload & restart preserve state | ⬜ TODO(human) | ⬜ TODO(human) |
| **UAT-05** | Authentication Boundaries, Session Invalidation & Back-Button Protection | ⬜ TODO(human) | ⬜ | Logout clears cookie; unauthenticated -> `401` | ⬜ TODO(human) | ⬜ TODO(human) |
| **UAT-06** | Full Lifecycle incl. Simulated Payment & Completion Guard *(New — Re-test required)* | ⬜ TODO(human) | ⬜ | Unpaid `READY -> COMPLETED` rejected `409`; `PAID` completes cleanly | ⬜ TODO(human) | ⬜ TODO(human) |
| **UAT-07** | Customer Cancel & Operator Reject Restore Stock Atomically *(New — Re-test required)* | ⬜ TODO(human) | ⬜ | `CANCELLED`/`REJECTED` restores `stockQuantity` and records history | ⬜ TODO(human) | ⬜ TODO(human) |
| **UAT-08** | Operator Sales Analytics Matches Expected Arithmetic *(New — Re-test required)* | ⬜ TODO(human) | ⬜ | `netRevenueMinor` excludes cancelled/rejected; totals match orders | ⬜ TODO(human) | ⬜ TODO(human) |

---

## 2. Defect Register (Updated Final Status)

| Defect ID | Severity | Affected Behavior | Final Status | Fix / Re-test Version | Blockers |
|---|---|---|---|---|---|
| **#83 (`UAT-DEF-01`)** | Major | Checkout confirmation banner unmounted on tab switch (`client/src/App.tsx`) | **Closed & Verified** | `e4749bb` / `v1.0.0` | None |
| **#84 (`UAT-DEF-02`)** | Critical | Order ID float/invalid coercion (`orders.ts`, `operatorOrders.ts`) | **Closed & Verified** | `e4749bb` / `v1.0.0` | None |
| **#85 (`UAT-DEF-03`)** | Minor | Cart quantity selector exceeded `stockQuantity < 10` | **Closed & Verified** | `e4749bb` / `v1.0.0` | None |
| **#86 (`UAT-DEF-04`)** | Minor | Operator Queue currency format used `THB` instead of `฿` | **Closed & Verified** | `e4749bb` / `v1.0.0` | None |
| **L5-04** | Operational | Cloud SQL `s3c35c9bd-pg` paused (`activation-policy=NEVER`) between sessions | **Operational / Tracked** | Re-verified on deploy | Start Cloud SQL before live demo/UAT |

---

## 3. Definition-of-Done Review

| Criterion | Evidence Pointer | Status |
|---|---|---|
| **Required behavior (`F-01`–`F-12`, P0 `F-10` complete)** | `docs/final-delivery/completion-table.md`, `docs/final-delivery/traceability-final.md` | **Met** (code/API/unit; `NFR-06` manual pending) |
| **Automated tests & clean builds** | `docs/final-delivery/evidence/final-counts.txt` (`server` 35/35 files, 167/168 tests; `client` 16/16 files, 50/52 tests) | **Met** |
| **Review / integration (PRs + TDD RED->GREEN)** | `docs/final-delivery/evidence.md`, PRs `#134`–`#138` (`sprint3-staging` -> `main`) | **Met** |
| **Independent acceptance (UAT + Post-deploy)** | `docs/final-delivery/qa.md` §1, `docs/final-delivery/post-deploy.md` | **Partial** (`⬜ TODO(human)` on live `v1.0.0`) |
| **Deployment (`v1.0.0` tag + Cloud Run)** | Git tag `v1.0.0` (`bfc160d`), `.github/workflows/deploy.yml`, `/api/health` | **Met** (live DB check in `post-deploy.md`) |
| **Documents & configuration** | `docs/final-delivery/setup-summary.md`, `docs/sprints/sprint-3/definition-of-done.md`, `README.md` | **Met** |

---

## 4. Known Defects, Limitations & Technical Debt

| Item | Category | Impact | Sensible Next Action |
|---|---|---|---|
| `NFR-06` Responsive UI visual check (`375/768/1920px`) | Limitation (Manual verification) | Automated RTL layout tests pass (`ResponsiveLayout.test.tsx`), but live browser visual sign-off is pending | Human tester completes `docs/final-delivery/nfr06-manual.md` with screenshots |
| `L5-04` Cloud SQL `activation-policy=NEVER` | Operational constraint | `/api/ready` returns `503` while DB instance is stopped for cost control | Ensure Cloud SQL is started before live demo, UAT, and grading |
| Pre-existing skipped/todo tests (`categories.test.ts` 1 skipped, 1 server todo, 2 client todos) | Technical debt | Legacy Lab 1 / placeholder tests remain skipped/todo and are excluded from pass counts | Clean up or implement in post-course maintenance; zero impact on `F-01`–`F-12` |
