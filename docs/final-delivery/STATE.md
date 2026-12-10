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
| `NFR-07`, `NFR-05`, UI retry | Done in `FD-03` (`d245baa` RED → GREEN); `nfr06-manual.md` ready for human | — | FD-03 (done) |
| Skipped/todo tests & open defects | 1 skipped server file (`categories.test.ts`), 1 server todo, 2 client todos | S | FD-04 |
| All-endpoint AuthZ matrix + API lifecycle | Done in `FD-05` (`37/37` passed: 23 routes in matrix + full lifecycle) | — | FD-05 (done) |
| Verification scripts & matrices | Done in `FD-06` (`final-verify.sh` + `gen-traceability.mjs` dry run OK) | — | FD-06 (done) |
| Release `v1.0.0`, GCP deploy, durability | Executed in `FD-07`: `final-verify.sh`, release PR `sprint3-staging -> main`, `v1.0.0`, `setup-summary.md`, `post-deploy.md` | — | FD-07 (done) |
| QA pack, Evidence pack, Final PDF & Video | Done: `FD-08` (`qa.md`), `FD-09` (`evidence-pack.md`), `FD-10` (`FINAL_PDF.md`, `video-script.md`, `SUBMIT_CHECKLIST.md`) | — | FD-08..10 (done) |

## Next
- Human steps remaining (`⬜ TODO(human)` / `📸 TODO(human)`): `nfr06-manual.md`, `post-deploy.md`, `qa.md` §1, `evidence-pack.md` §5, video recording, PDF export, and LEB2 submission (`SUBMIT_CHECKLIST.md`).
