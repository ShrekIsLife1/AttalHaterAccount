# UniMerch — Project Deliverable 2 (Living Draft)

> **Status legend:** ✅ done · 🟡 partial · ⬜ missing · 📸 screenshot needed

## Front Page 🟡
- **Course:** CPE 334 — Introduction to Software Engineering in the Age of AI Agents (Semester 1/2026)
- **Team:** AttalHaterAccount — Clément Dominique Delrieu (`69540460016`, `@ClemDelGh`) & Baptiste Carré (`69540460014`, `@ShrekIsLife1`)
- **Theme / Context:** Theme 4 — E-Commerce / Ordering System (**UniMerch** Campus Store)
- **Repository URL:** `https://github.com/ShrekIsLife1/AttalHaterAccount`
- **Accepted Sprint 1 Tag:** `v0.1.0-sprint1` (`b011f66ff4a5dd891d441ba54d8089769c84af27`)
- **Lab 6 Fix Release (`main` HEAD at D2 start):** `e4749bb` (includes PR #92–#99)
- **Sprint 2 Release Tag / Commit:** `<S2_RELEASE_COMMIT>`
- **Integrated Release Candidate Tag / Commit:** `<RC_COMMIT>`
- **Deployed URL & Version:** `https://s3c35c9bd-4d7hbszvwq-as.a.run.app` · `⬜ TODO(human): verify post-resume version`

## Navigation Table ⬜ *(filled in D2-16)*
| Part | Pages | IDs Covered |
|---|---|---|
| Part A — Sprint 1 Continuity & Change Status | `⬜` | `F-01`–`F-05`, `v0.1.0-sprint1` |
| Part B — Sprint 2 Contracts & Working Increment | `⬜` | `F-06`–`F-09`, `AC-19`–`AC-44` |
| Part C — Sprint 3 Contracts & Progress | `⬜` | `F-10`–`F-12` |
| Part D — Updated Requirements & Traceability | `⬜` | `FR-01`–`FR-13`, `BR-01`–`BR-14`, `NFR-01`–`NFR-08` |
| Part E — Integrated Release Candidate | `⬜` | `<RC_COMMIT>` |

## Version Table 🟡
| Version | Tag | Commit | Date | Deployed? | CI Run |
|---|---|---|---|---|---|
| Sprint 1 Freeze | `v0.1.0-sprint1` | `b011f66` | 2026-11-08 | Tag only | — |
| Lab 5 + Lab 6 Fixes | — | `e4749bb` | 2026-12-08 | Cloud SQL paused (`503` `/api/ready`, `/api/version` = `548ff0e`) | `test-and-docker` PASS |
| Sprint 2 Release | `v0.2.0-sprint2` | `<S2_RELEASE_COMMIT>` | `⬜` | `⬜` | `⬜` |
| Integrated RC | `v0.3.0-rc1` | `<RC_COMMIT>` | `⬜` | `⬜` | `⬜` |

---

## Part A — Sprint 1 Continuity and Change Status 🟡
### A.1 Accepted Sprint 1 Release & Baseline Audit ✅ (D2-01)
See `docs/project-deliverable-2/audit.md` and `docs/project-deliverable-2/evidence/issue-01_baseline_*.txt`.

### A.2 Continuity Demonstration ⬜ *(D2-16)*
### A.3 Change / Defect Register ⬜ *(D2-02)*
### A.4 Approved Baseline Revisions + Rationale ⬜ *(D2-02)*
### A.5 Status of Lab 5–7 Findings ⬜ *(D2-02)*

---

## Part B — Sprint 2 Contracts and Working Increment ⬜
### B.1 Contracts (`F-06`–`F-09`) & Data/State Model ⬜ *(D2-03)*
### B.2 STS & Definition of Done ⬜ *(D2-04)*
### B.3 History Table (Contract / RED / GREEN / Merge) ⬜
### B.4 Sprint 2 Feature Completion Table ⬜ *(D2-10 / D2-11)*
| Feature | AC | Implementation | Executed Verification | Result | Accepted Release |
|---|---|---|---|---|---|

### B.5 AC → TEST → File → Result ⬜
### B.6 TDD RED/GREEN Evidence ⬜
### B.7 Program Demonstrations & Test Excerpts ⬜ *(D2-16)*
### B.8 Issue/PR Chains & Staging Integration ⬜

---

## Part C — Sprint 3 Contracts and Progress ⬜
### C.1 Contracts (`F-10`–`F-12`), STS & DoD ⬜ *(D2-12)*
### C.2 Sprint 3 Feature Status Table ⬜ *(D2-13 / D2-14)*
### C.3 Implemented Workflow Evidence (`F-10`) ⬜ *(D2-13)*
### C.4 Remaining-Work Plan (by 13 December) ⬜ *(D2-16)*

---

## Part D — Updated Requirements and Traceability ⬜
### D.1 SRS, Feature Inventory & System SDS Summary ⬜ *(D2-02 / D2-15)*
### D.2 Complete Traceability Matrix & Coverage Gaps ⬜ *(D2-15)*

---

## Part E — Integrated Release Candidate ⬜
### E.1 Candidate Build, Regression & GCP Deployment ⬜ *(D2-15)*
### E.2 Post-Deployment Checks (MANUAL) & Setup Summary ⬜ *(D2-15 / D2-16)*
### E.3 Readiness Review & Completion Plan (13 December) ⬜ *(D2-16)*

---

## Contribution Table 🟡
| Issue | Title | Author | Reviewer | Notes / PR |
|---|---|---|---|---|
| D2-01 | Repo audit, baseline freeze & Deliverable 2 setup | Cl (`@ClemDelGh`) | Ba (`@ShrekIsLife1`) | Audit on `main` (`e4749bb`), created `sprint2-staging`, ran baseline Vitest suites. |

## AI-Use Declaration 🟡
| Issue | Tool | Task | Human Verification |
|---|---|---|---|
| D2-01 | Antigravity | Audited repo docs vs code, created corrected 16-issue Deliverable 2 plan + `PDF_DRAFT.md`, ran baseline tests. | Cl & Ba verify test counts and drift table. |
