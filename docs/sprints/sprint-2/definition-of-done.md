# Product Definition of Done (DoD) — Sprint 2

**Project:** UniMerch Campus Store (Theme 4: E-Commerce or Ordering System)  
**Course:** CPE 334 — Introduction to Software Engineering in the Age of AI Agents  
**Issue:** `D2-04` (`#104`) · **Author:** Ba (`@ShrekIsLife1`) · **Reviewer:** Cl (`@ClemDelGh`)  
**Status:** Approved Engineering Contract Baseline

---

## 1. Purpose & Application Scope

This Definition of Done (DoD) governs all engineering work delivered for **Sprint 2 (`D2-03`–`D2-11`, features `F-06`–`F-09`, `AC-19`–`AC-38`)**. Every Issue, feature branch, and Pull Request targeting `sprint2-staging` (and the Sprint 2 release PR `sprint2-staging -> main` / tag `v0.2.0-sprint2`) is strictly considered **Done** only when all criteria below are verified and peer-reviewed.

---

## 2. Global Definition of Done Checklist

### 2.1 Specification & Contract Adherence
- [ ] **Contract Compliance:** Behavior strictly adheres to `docs/sprints/sprint-2/F-06-catalog-management.md`, `F-07-reject-cancel.md`, `F-08-fulfillment.md`, `F-09-simulated-payment.md`, and `data-and-state-model.md`.
- [ ] **7 × 7 State Machine & Concurrency Guards:** State transitions validate actor role, order status, and `paymentStatus` via atomic `prisma.$transaction` conditional `WHERE` checks, returning `409 Conflict` on invalid transitions or concurrent races (`Promise.all` verified).
- [ ] **Uniform Error & ID Safety (`NFR-07`):** All malformed/non-integer route `:id` params return `400 Invalid ... ID` via `parsePositiveIntId`, and error responses never leak stack traces or Prisma internals.
- [ ] **Additive Migration & Backfill (`NFR-08`):** Prisma migrations in `server/prisma/migrations/` are strictly forward/additive (zero `DROP TABLE`/`DROP COLUMN`), preserve Sprint 1 data, and backfill `paymentStatus = UNPAID` + `OrderStatusHistory`.

### 2.2 Testing & Quality Assurance
- [ ] **Strict TDD Evidence (`D2-05`–`D2-09`):** Each implementation issue commits a failing RED test (`test: ... (RED)`) **before** the GREEN fix/implementation (`feat: ... (GREEN)`). Commit history proves test precedence.
- [ ] **Full STS Coverage:** All planned Sprint 2 tests (`TEST-27`–`TEST-51` in `docs/sprints/sprint-2/sts.md`) plus all Sprint 1, Lab 5, and Lab 6 regression suites pass with zero failures.
- [ ] **Zero Weakened Assertions:** No existing or new assertion is commented out or stubbed to pass; any pre-existing skipped/todo items (`categories.test.ts`, `App.test.tsx`) are disclosed transparently.
- [ ] **Build Verification:** Both `cd server && npm run build` (`tsc`) and `cd client && npm run build` (`tsc && vite build`) exit `0` after the final edit.

### 2.3 Security & Code Quality
- [ ] **No Secrets in Git:** Zero passwords, tokens, database URLs, or session secrets in code, tests, or evidence files (`SEED_PASSWORD` / env vars only).
- [ ] **Server-Authoritative Pricing & Simulation Boundary:** `priceMinor` (`> 0`), `totalMinor`, and simulated payment totals/references are computed strictly server-side (`BR-01`, `BR-13`); no real payment or card data is accepted or stored.
- [ ] **Author & Reviewer Verification:** Both teammates inspect AI-assisted diffs line-by-line and understand every DB transaction and state guard.

### 2.4 Living Draft & Evidence Capture
- [ ] **Living Draft Updated:** `docs/project-deliverable-2/PDF_DRAFT.md` (Parts B.2–B.8, Contribution Table, AI-Use Declaration) is updated in the same PR.
- [ ] **Evidence Logged:** Red/Green test outputs, regression counts, and checks are saved under `docs/project-deliverable-2/evidence/` (`issue-<NN>_<topic>.txt`).

### 2.5 GitHub Integration & Peer Review
- [ ] **Branch Discipline:** Each issue uses its designated `issue/d2-XX-*` branch from `sprint2-staging` and opens a PR targeting `sprint2-staging` (never bypassing review).
- [ ] **Substantive Review:** The peer reviewer posts a specific verification finding (not just "LGTM") before approving, merging, and closing the corresponding GitHub Issue.
