# Software Test Specification (STS) — Sprint 3

**Project:** UniMerch Campus Store (Theme 4: E-Commerce or Ordering System)  
**Issue:** `D2-12` (`#112`) · **Author:** Ba (`@ShrekIsLife1`) · **Reviewer:** Cl (`@ClemDelGh`)  
**Scope:** Sprint 3 Verification Plan (`TEST-52`–`TEST-62`, covering `AC-39`–`AC-48` for `F-10`–`F-12`)  
**Stack:** Vitest + Supertest (`server/tests/sprint-3/`), Vitest + React Testing Library (`client/tests/sprint-3/`) (`CR-06`)

---

## STS Master Test Matrix (`TEST-52` – `TEST-62`)

| TEST ID | Linked AC / Req | Feature | Priority | Precondition & Action | Expected Result | Planned File Path |
|---|---|---|---|---|---|---|
| **TEST-52** | `AC-39` (`FR-12`, `BR-14`) | `F-10` | **P0** | Seeded + mixed orders (`PLACED`, `COMPLETED`/`PAID`, `CANCELLED`, `REJECTED`); `OPERATOR` calls `GET /api/operator/analytics` | `200 OK`; `netRevenueMinor` excludes `CANCELLED` & `REJECTED`, `statusBreakdown` & `paymentBreakdown` match DB counts | `server/tests/sprint-3/operator-analytics.api.test.ts` |
| **TEST-53** | `AC-40` (`BR-14`) | `F-10` | **P0** | Orders containing multiple quantities across products; `OPERATOR` calls `/api/operator/analytics` | `topProducts` sorted descending by `unitsSold` (excluding `CANCELLED`/`REJECTED`); `dailySummary` sums per day accurately | `server/tests/sprint-3/operator-analytics.api.test.ts` |
| **TEST-54** | `AC-41` (`FR-12`, `NFR-07`) | `F-10` | **P0** | Call `/analytics` with valid `?from=&to=`, empty date window, invalid date (`?from=bad`), and `from > to` | Valid/empty windows return `200` with accurate/zeroed metrics; invalid date or `from > to` returns `400` `{ error }` | `server/tests/sprint-3/operator-analytics.api.test.ts` |
| **TEST-55** | `AC-42` (`BR-08`, `NFR-01`) | `F-10` | **P0** | Anonymous, `CUSTOMER`, and `OPERATOR` call `GET /api/operator/analytics`; render `<App />` as `CUSTOMER` & `OPERATOR` | Anon → `401`, `CUSTOMER` → `403`, `OPERATOR` → `200`; `Sales Analytics` nav link visible only for `OPERATOR` | `server/tests/sprint-3/operator-analytics.api.test.ts`, `client/tests/sprint-3/OperatorAnalytics.test.tsx` |
| **TEST-56** | `AC-43` (`FR-12`) | `F-10` | **P0** | Mocked analytics responses (populated, empty, error) in `<OperatorAnalytics />` + full flow in `<App />` | Renders `฿` KPI cards via `formatTHB`, status badges, top products, date filters, loading/empty/error states | `client/tests/sprint-3/OperatorAnalytics.test.tsx`, `client/tests/sprint-3/Sprint3AnalyticsE2E.test.tsx` |
| **TEST-57** | `AC-44` (`FR-13`) | `F-11` | **P1 Stretch** | Active + inactive products; call `GET /api/products?q=hoodie` and `GET /api/products?q=` + >100 char query | Case-insensitive match returns active items only; bare `/api/products` preserved; >100 chars returns `400` | `server/tests/sprint-3/search-filter.api.test.ts` |
| **TEST-58** | `AC-45` (`FR-13`, `BR-05`) | `F-11` | **P1 Stretch** | Orders across customers & statuses; query `GET /api/operator/orders?status=READY&email=customer1` & `/api/orders?status=PLACED` | Scoped results returned; customer cannot query other customers (`BR-05`); invalid enum status → `400` | `server/tests/sprint-3/search-filter.api.test.ts` |
| **TEST-59** | `AC-46` (`FR-13`) | `F-11` | **P1 Stretch** | Type search query in `<Catalog />` & status filter in `<OperatorOrders />` | Filtered results & empty-match message render dynamically | `client/tests/sprint-3/SearchFilter.test.tsx` |
| **TEST-60** | `AC-47` (`NFR-05`) | `F-12` | **P1 Stretch** | Measure elapsed time across catalog, 10-line order placement, fulfillment, and `/api/operator/analytics` | All measured endpoints respond `< 1000ms` under test run (`NFR-05`) | `server/tests/sprint-3/performance-sla.api.test.ts` |
| **TEST-61** | `AC-48` (`NFR-06`) | `F-12` | **P1 Stretch** | Render key customer & operator views at simulated `375px`, `768px`, and `1920px` widths | Responsive utility wrappers (`table-responsive`, Bootstrap grid) present without blocking errors | `client/tests/sprint-3/ResponsiveLayout.test.tsx` |
| **TEST-62** | `F-10`–`F-12` E2E | `F-10` | **P0** | Fresh DB API journey: create/place/pay/complete + cancel + reject → inspect `/api/operator/analytics` | `netRevenueMinor`, `completedOrders`, `cancelledOrRejectedOrders`, and `topProducts` reflect exact DB state | `server/tests/sprint-3/e2e-sprint3.api.test.ts` |
