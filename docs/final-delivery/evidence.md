# Final Delivery Evidence Index

| ID | What | Command | Commit | File |
|---|---|---|---|---|
| `FD-01-S` | Baseline server build + Vitest (`30/31` files, `128/129` tests) | `cd server && npm run build && npm test -- --run` | `a73556b` | [issue-01_server.txt](evidence/issue-01_server.txt) |
| `FD-01-C` | Baseline client build + Vitest (`15/15` files, `49/51` tests) | `cd client && npm run build && npm test -- --run` | `a73556b` | [issue-01_client.txt](evidence/issue-01_client.txt) |
| `FD-03-R` | NFR-07 error envelope + UI Retry RED | `vitest run error-format ErrorStates` | `d245baa` | [issue-03_red.txt](evidence/issue-03_red.txt) |
| `FD-03-G` | NFR-07/NFR-05/Retry GREEN (`3` server + `1` client files) | `vitest run error-format performance ErrorStates` | `HEAD` | [issue-03_green.txt](evidence/issue-03_green.txt) |
| `NFR-05` | 20-run 10-line order latency (Median `6.90ms`, P95 `8.23ms`) | `npx vitest run tests/sprint-3/performance` | `HEAD` | [nfr05-latency.txt](evidence/nfr05-latency.txt) |
| `FD-05` | All-endpoint AuthZ matrix (36) + full API lifecycle (1): `37/37` passed | `npx vitest run tests/sprint-3/authorization-all tests/sprint-3/lifecycle` | `b225b0e` | [issue-05_authz_lifecycle.txt](evidence/issue-05_authz_lifecycle.txt) |
| `FD-06` | `final-verify.sh` + `gen-traceability.mjs` dry run (`server` 167/168, `client` 50/52) | `bash scripts/final-verify.sh` | `b225b0e` | [final-counts.txt](evidence/final-counts.txt) |
