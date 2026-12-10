# Product Definition of Done (DoD) — Sprint 3

**Project:** UniMerch Campus Store (Theme 4: E-Commerce or Ordering System)  
**Issue:** `D2-12` (`#112`) · **Author:** Ba (`@ShrekIsLife1`) · **Reviewer:** Cl (`@ClemDelGh`)  
**Scope:** Sprint 3 (`D2-12`–`D2-16`: P0 `F-10`, Stretch P1 `F-11`/`F-12`, Integrated RC `v0.3.0-rc1`)

---

## Global Definition of Done Checklist
1. **Priority Scope Gate:**
   - **P0 Required (`F-10`, `D2-13`):** 100% implemented, TDD-tested (`TEST-52`–`TEST-56`, `TEST-62`), merged via PR to `sprint3-staging`.
   - **P1 Stretch (`F-11`/`F-12`, `D2-14`):** Implemented & tested as capacity allows; any unimplemented stretch sub-items are explicitly logged in `docs/sprints/sprint-3/status.md` and `PDF_DRAFT.md` Part C.4 Remaining-Work Plan (by 13 December) with zero hidden gaps.
2. **Contract & Security Compliance (`NFR-01`, `NFR-07`, `BR-14`):**
   - `GET /api/operator/analytics` strictly rejects anon (`401`) & `CUSTOMER` (`403`), formats nothing server-side beyond integer minor units, and returns uniform `{ error }` on `400`.
   - Existing Sprint 1 & Sprint 2 behavior (`GET /api/products`, bare `GET /api/operator/orders`, state machine `409`s) remains 100% intact.
3. **Strict TDD (`D2-13`):** RED tests (`test: ... (RED)`) committed prior to GREEN implementation (`feat: ... (GREEN)`) using merge commits (`--merge`, never squash).
4. **Zero Regressions & Clean Builds:** All Sprint 1, Sprint 2, Lab 5/6, and Sprint 3 Vitest suites + `tsc` & `vite build` exit `0` after final edit; pre-existing skipped/todo tests transparently disclosed.
5. **Living Draft & Evidence:** `docs/project-deliverable-2/PDF_DRAFT.md` (Parts C–E, Contributions, AI-Use) and `docs/project-deliverable-2/evidence/issue-<NN>_*` updated in every PR.
