# Final Delivery State

- **Branch / Commit:** `issue/fd-01-state` (merged `origin/main` `823c22b` into `sprint3-staging` `a73556b`)
- **Tags:** `v0.2.0-sprint2` (`823c22b`) | **Target release tag:** `v1.0.0`
- **Deployed GCP (`s3c35c9bd-4d7hbszvwq-as.a.run.app`):** `823c22b` (`/api/health` OK)
- **Baseline Tests (`issue-01_server.txt`, `issue-01_client.txt`):**
  - `server`: `30 passed | 1 skipped (31)` files, `128 passed | 1 todo (129)` tests; `tsc` OK
  - `client`: `15 passed (15)` files, `49 passed | 2 todo (51)` tests; `tsc && vite build` OK

## Gap List
| ID | Gap | Cost | Issue |
|---|---|---|---|
| `F-11` | Already implemented & tested (`search-filter.api.test.ts`, `SearchFilter.test.tsx`) | — | FD-02 (skip) |
| `NFR-07`, `NFR-05`, `NFR-06`, UI retry | Need uniform error-format matrix test, `nfr05-latency.txt`, `nfr06-manual.md`, `ErrorStates.test.tsx` | S | FD-03 |
| Skipped/todo tests & open defects | 1 skipped server file (`categories.test.ts`), 1 server todo, 2 client todos | S | FD-04 |
| All-endpoint AuthZ matrix + API lifecycle | Table-driven 401/403/404 matrix for all Sprint 1–3 routes + full lifecycle arithmetic test | M | FD-05 |
| Verification scripts & matrices | `final-verify.sh` + `gen-traceability.mjs` -> `traceability-final.md` & `completion-table.md` | M | FD-06 |
| Release `v1.0.0`, GCP deploy, durability | `sprint3-staging -> main`, tag `v1.0.0`, Cloud Run deploy, `setup-summary.md`, `post-deploy.md` | S | FD-07 |
| QA pack, Evidence pack, Final PDF & Video | `qa.md`, `extract-evidence.sh`, `video-script.md`, `build-final-md.sh`, `SUBMIT_CHECKLIST.md` | S | FD-08..10 |

## Next
- Merge `FD-01` -> `sprint3-staging`, skip `FD-02` (already tested), execute `FD-03` + `FD-05` + `FD-06`.
