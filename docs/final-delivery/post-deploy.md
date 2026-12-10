# Post-Deploy Verification & Durability Template (MANUAL)

> **Instructions for human testers:** Execute these steps against the deployed Cloud Run URL on tag `v1.0.0`. Leave no row blank before final submission; record actual observed results, your initials, timestamp, and deployed `/api/health` version.

| Step | Expected | Actual | Who | Time | Version |
|---|---|---|---|---|---|
| 1. Customer login (`customer1`) | Redirects to Catalog; session cookie set | ⬜ TODO(human) | ⬜ | ⬜ | ⬜ |
| 2. Place multi-item order | `201 Created`, status `PLACED`, stock decremented | ⬜ TODO(human) | ⬜ | ⬜ | ⬜ |
| 3. Operator login (`operator1`) & Accept | Status `ACCEPTED`, moves out of incoming queue | ⬜ TODO(human) | ⬜ | ⬜ | ⬜ |
| 4. Customer Pay (Simulated `SUCCESS`) | `paymentStatus = PAID`, Digital Counter Receipt shown | ⬜ TODO(human) | ⬜ | ⬜ | ⬜ |
| 5. Operator Prepare -> Ready -> Complete | Transitions cleanly to `COMPLETED` | ⬜ TODO(human) | ⬜ | ⬜ | ⬜ |
| 6. Customer reload My Orders | Order still visible as `COMPLETED` & `PAID` | ⬜ TODO(human) | ⬜ | ⬜ | ⬜ |
| 7. Forbidden call (`CUSTOMER` -> `/api/operator/analytics`) | `403 Forbidden` `{ "error": "..." }` | ⬜ TODO(human) | ⬜ | ⬜ | ⬜ |
| 8. Durability: place synthetic order, redeploy/restart Cloud Run revision, re-fetch order | Synthetic order ID & items remain intact after revision restart | ⬜ TODO(human) | ⬜ | ⬜ | ⬜ |
