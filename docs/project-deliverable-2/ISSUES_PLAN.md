# UniMerch — Deliverable 2: Corrected & Streamlined Issue Plan (16 Issues)

**Course:** CPE 334 · **Weight:** 70 pts · **Team:** Cl (`@ClemDelGh`) & Ba (`@ShrekIsLife1`)
**Artifact Folder:** `docs/project-deliverable-2/` (avoids collision with Lab 5's `docs/deliverable-2/`).
**Test Stack:** Vitest + Supertest (`server/tests/`), Vitest + React Testing Library (`client/tests/`). (No `e2e/` Playwright folder exists yet; E2E journeys live in `client/tests/` and `server/tests/` unless Playwright is explicitly added.)

## Issue Index (Alternating Odd = Cl, Even = Ba)

| ID | Title | Part | Author | Reviewer | Priority | Branch |
|---|---|---|---|---|---|---|
| **D2-01** | Repo audit, baseline freeze & Deliverable 2 setup | A | Cl | Ba | P0 | `docs/d2-01-audit` |
| **D2-02** | Change/defect register & requirements refresh (SRS, features, plan) | A/D | Ba | Cl | P0 | `docs/d2-02-register-srs` |
| **D2-03** | Sprint 2 contracts & data/state model (`F-06`..`F-09`) | B | Cl | Ba | P0 | `docs/d2-03-sprint2-contracts` |
| **D2-04** | Sprint 2 STS, Definition of Done & SDS permission matrix | B | Ba | Cl | P0 | `docs/d2-04-sprint2-sts-dod` |
| **D2-05** | Migration & order state machine (TDD) | B | Cl | Ba | P0 | `feature/d2-05-migration-state-machine` |
| **D2-06** | F-06 Operator catalog management (API + UI, TDD) | B | Ba | Cl | P0 | `feature/d2-06-catalog-management` |
| **D2-07** | F-07 Reject/cancel order with stock restoration (API + UI, TDD) | B | Cl | Ba | P0 | `feature/d2-07-reject-cancel` |
| **D2-08** | F-08 Fulfillment statuses (`PREPARING -> READY -> COMPLETED`) (API + UI, TDD) | B | Ba | Cl | P0 | `feature/d2-08-fulfillment` |
| **D2-09** | F-09 Simulated payment status (API + UI, TDD) | B | Cl | Ba | P0 | `feature/d2-09-simulated-payment` |
| **D2-10** | Sprint 2 authorization hardening, cross-feature & E2E tests, completion table | B | Ba | Cl | P0 | `feature/d2-10-sprint2-regression-e2e` |
| **D2-11** | Sprint 2 release to `main`, tag `v0.2.0-sprint2`, GCP deploy & smoke | B/E | Cl | Ba | P0 | PR `sprint2-staging -> main` |
| **D2-12** | Sprint 3 contracts, STS & DoD (`F-10`, `F-11`, `F-12`) | C | Ba | Cl | P0 | `docs/d2-12-sprint3-contracts` |
| **D2-13** | F-10 Operator order & sales summaries (API + UI + E2E, TDD) | C | Cl | Ba | P0 | `feature/d2-13-summaries` |
| **D2-14** | [STRETCH P1] F-11 Search/filter & F-12 Hardening | C | Ba | Cl | P1 | `feature/d2-14-sprint3-stretch` |
| **D2-15** | Updated SRS/features/SDS/traceability + Integrated RC (`v0.3.0-rc1`) & GCP deploy | D/E | Cl | Ba | P0 | `docs/d2-15-traceability` / PR `sprint3-staging -> main` |
| **D2-16** | Continuity demo, evidence pack, remaining-work plan (13 Dec) & final PDF | A/C/E | Ba | Cl | P0 | `docs/d2-16-final-pdf` |

## Key Corrections Applied vs Initial Draft
1. **Folder conflict fixed:** Uses `docs/project-deliverable-2/` instead of `docs/deliverable-2/` (which holds Lab 5).
2. **Real IDs aligned:** Keeps `docs/srs.md` IDs (`NFR-01`..`NFR-04` Sprint 1, `NFR-05` latency, `NFR-06` responsive 375–1920px; adds `NFR-07` uniform errors, `NFR-08` migration safety). Tracks `FR-11` (`PENDING` -> `UNPAID/PAID/FAILED`) and `F-09` (digital receipt) in `D2-02` baseline revisions.
3. **Real test runner:** Uses Vitest (`server/tests/sprint-2/`, `client/tests/sprint-2/`) instead of assuming a non-existent `e2e/` Playwright folder.
4. **Realistic scope for 10–13 Dec:** Consolidated to 16 issues; `F-10` (Summaries) is the required implemented & tested Sprint 3 workflow (`D2-13`), while `F-11`/`F-12` (`D2-14`) are P1 stretch (carried cleanly to `D2-16` Remaining Work if time-boxed).
