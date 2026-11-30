# UniMerch Sprint 1 — Safe UAT Handoff Package

**Document Version:** 1.0.0  
**Product Team (T1):** Clément Delrieu (`69540460016`, `@ClemDelGh`) & Baptiste Carré (`69540460014`, `@ShrekIsLife1`)  
**Independent UAT Team (T2):** Ari (`69540460006`) & Mathys (`69540460017`)  
**Repository:** `https://github.com/ShrekIsLife1/AttalHaterAccount`  
**Live Deployed URL:** `https://s3c35c9bd-4d7hbszvwq-as.a.run.app`  
**Tested Baseline Commit:** `e48e549df7afce0e64e42ab61fab44f9fbf67876` (Sprint 1 tag `v0.1.0-sprint1` / `b011f66`; Lab 5 Cloud Run release, Sprint 1 scope and contracts unchanged)  
**Version Verification:** `GET https://s3c35c9bd-4d7hbszvwq-as.a.run.app/api/version`  
**Health / Readiness:** `GET /api/health` · `GET /api/ready`

---

## 1. Accepted-for-Test Scope

- **In Scope (Sprint 1):** `F-01` (Session Auth & RBAC), `F-02` (Authoritative Catalog & Live Stock), `F-03` (Multi-Item Order Placement, Server Pricing & Atomic Decrement), `F-04` (Customer Order History & Ownership Isolation), `F-05` (Operator Order Queue & `PLACED -> ACCEPTED` Transition), covering `AC-01` through `AC-18` (see `docs/traceability.md` and `docs/lab6/uat-cases.md`).
- **Out of Scope (Do Not Test / Do Not Report as Defects):**
  - **Sprint 2:** Operator catalog/stock CRUD (`F-06`), order cancellation/rejection (`F-07`), extended fulfillment lifecycle `PREPARING -> READY -> COMPLETED` (`F-08`), simulated payments (`F-09`).
  - **Sprint 3:** Sales metrics dashboard (`F-10`), advanced search/filtering (`F-11`), performance/responsive hardening (`F-12`).

---

## 2. Test Accounts (Labels & Roles Only — No Secrets)

> [!IMPORTANT]
> Passwords for these synthetic accounts are delivered **privately** to T2 via the direct course handoff channel. **Never** commit passwords, tokens, or session cookies to Git or include them in screenshots/PDFs.

| Account Label | Role | Email | Purpose in UAT |
|---|---|---|---|
| `customer1` | `CUSTOMER` | `customer1@example.com` | Primary customer journey (`UAT-01`), boundary checks (`UAT-02`), order ownership target (`UAT-03`, `UAT-04`), auth (`UAT-05`). |
| `customer2` | `CUSTOMER` | `customer2@example.com` | Cross-customer isolation check (attempts to open `customer1`'s order → 404) and operator-route denial (`UAT-03`). |
| `operator1` | `OPERATOR` | `operator1@example.com` | Incoming `PLACED` queue, order acceptance (`UAT-04`), duplicate-accept 409 guard, and operator-cannot-order 403 check (`UAT-03`). |

*(Backup seeded accounts `customer3@example.com` [`CUSTOMER`] and `operator2@example.com` [`OPERATOR`] also exist in the database if needed.)*

---

## 3. Seeded Synthetic Data & Starting State

All products are seeded idempotently by `server/prisma/seed.ts` with integer pricing in THB satang (`priceMinor`):

| ID | Product Name | Price (`priceMinor` / THB) | Starting Stock | `isActive` | Used In |
|---:|---|---:|---:|:---:|---|
| 1 | UniMerch Classic Hoodie | `59000` (590.00 THB) | `25` | `true` | `UAT-01` (qty `2`) |
| 2 | UniMerch Heritage T-Shirt | `29000` (290.00 THB) | `50` | `true` | `UAT-01` (qty `1`) |
| 3 | Campus Spiral Notebook A5 | `8500` (85.00 THB) | `40` | `true` | General catalog |
| 4 | Ceramic Coffee Mug | `15000` (150.00 THB) | `30` | `true` | General catalog |
| 5 | Insulated Water Bottle 750ml | `35000` (350.00 THB) | `20` | `true` | General catalog |
| 6 | Embroidered University Cap | `22000` (220.00 THB) | `15` | `true` | General catalog |
| 7 | Metal Ballpoint Pen Set | `12000` (120.00 THB) | `0` | `true` | `UAT-02` (zero-stock boundary) |
| 8 | Vintage Canvas Tote Bag | `18000` (180.00 THB) | `10` | `false` | `UAT-02` (inactive item, hidden from UI) |

---

## 4. Execution Sequence & Session Hygiene

1. **Recommended Order:** `UAT-05` (Auth) → `UAT-01` (Normal Journey) → `UAT-03` (Ownership & RBAC) → `UAT-04` (State Transition & Persistence) → `UAT-02` (Boundaries).
2. **Case Dependencies:** `UAT-01`, `UAT-02`, and `UAT-05` are independent. `UAT-03` and `UAT-04` depend on the order created in `UAT-01` — record the generated `Order ID` from `UAT-01` before running `UAT-03` and `UAT-04`.
3. **Switching Accounts:** Always click **Logout** between role switches (or use separate Incognito/Private browser windows for `customer1`, `customer2`, and `operator1`).

---

## 5. Reset & Cleanup Procedure

- **Behavior to Note:** Sprint 1 orders are immutable (no delete/cancel endpoint exists in Sprint 1). Previously placed orders remain in order history; when running `UAT-01` → `UAT-03` → `UAT-04`, always reference the newly created `Order ID`.
- **Restoring Seeded Stock & Accounts (Product Team T1):**
  Re-running the Cloud Run migration/seed job (`s3c35c9bd-migrate`) idempotently resets all 5 demo users (`isActive: true`) and all 8 products to their exact starting stocks (`25`, `50`, `40`, `30`, `20`, `15`, `0`, `10`) without duplicating rows:
  ```bash
  gcloud run jobs execute s3c35c9bd-migrate \
    --region=asia-southeast1 \
    --project=cpe-se-course-2026 \
    --wait
  ```
- **Local / Docker Equivalent:** `cd server && npm run prisma:seed` (with `DATABASE_URL` and `SEED_PASSWORD` set).

---

## 6. Known Environment Quirks & Contact

- **Cold Start:** Cloud Run uses `min-instances=0` (scales to zero when idle). The first request after inactivity may take ~2–4 seconds.
- **No Self-Registration:** Only seeded accounts exist in Sprint 1 (`AC-18`).
- **Contact & Response Window:**
  - Product Team (T1): Clément Delrieu (`@ClemDelGh`) & Baptiste Carré (`@ShrekIsLife1`) via the shared team chat channel.
  - Response window: within **2 hours** during scheduled UAT sessions (UTC+7).
  - Defect reporting: open a GitHub Issue in `ShrekIsLife1/AttalHaterAccount` with label `uat-defect` **and** notify T1 in the shared chat.
  - **Deployment Freeze Rule:** T1 will notify T2 **before** deploying any change that could affect testing.
