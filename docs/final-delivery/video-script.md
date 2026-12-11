# UniMerch Final Delivery Video Script (<= 4 min)

- **Target URL:** `https://s3c35c9bd-4d7hbszvwq-as.a.run.app` (`v1.0.0`)
- **Presenters:** Cl (`Clément Delrieu`) & Ba (`Baptiste Carré`) — alternating segments

## Script Segments
1. **[0:00–0:30] Intro & Version (Cl):** Team names, CPE 334 Theme 4 (UniMerch Campus Store), open `/api/health` + UI showing deployed `v1.0.0`.
2. **[0:30–1:15] Customer Order & Payment (Ba):** Login as `customer1@example.com`, place multi-item order (`PLACED`), inspect stock decrement, trigger simulated payment (`SUCCESS` -> `PAID` + Digital Counter Receipt).
3. **[1:15–2:00] Operator Fulfillment (Cl):** Login as `operator1@example.com`, accept -> prepare -> ready -> complete (`COMPLETED`); switch back to customer and reload to show persisted `COMPLETED`.
4. **[2:00–2:30] Cancel & Stock Restore + Summary (Ba):** Place a second order, cancel it (`CANCELLED`), show catalog stock restored, open Operator Sales Analytics (`netRevenueMinor` excludes cancelled).
5. **[2:30–3:15] Business Rule & AuthZ Rejections (Cl):** Attempt completing an unpaid order (`409 Conflict` shown in UI) and run `curl` as customer against `/api/operator/analytics` (`403 Forbidden`).
6. **[3:15–4:00] Completion & Limitations (Ba):** Show `completion-table.md` (`F-01`–`F-12` status, `35/35` server & `16/16` client suites) and state known limitations (`NFR-06` manual check, `L5-04` DB pause).

## Timestamp Index Template (Fill After Recording)
| Time | Segment |
|---|---|
| `⬜ 0:00` | Team, Theme, Deployed `v1.0.0` |
| `⬜ 0:30` | Customer Order & Simulated Payment |
| `⬜ 1:15` | Operator Fulfillment (`ACCEPTED` -> `COMPLETED`) |
| `⬜ 2:00` | Cancel Stock Restore & Operator Analytics |
| `⬜ 2:30` | Business Rule (`409`) & RBAC (`403`) Rejection |
| `⬜ 3:15` | Completion Summary & Known Limitations |
