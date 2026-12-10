# Sprint 2 Data & State Model (`F-06`–`F-09`)

**Sprint:** Sprint 2
**Linked Requirements:** `FR-08`–`FR-11`, `BR-09`–`BR-13`, `NFR-07`, `NFR-08`

---

## 1. Order State Machine & Full Transition Matrix (7 × 7)

**States:** `PLACED`, `ACCEPTED`, `PREPARING`, `READY`, `COMPLETED`, `REJECTED`, `CANCELLED`
**Terminal States:** `COMPLETED`, `REJECTED`, `CANCELLED`

| From \ To | `PLACED` | `ACCEPTED` | `PREPARING` | `READY` | `COMPLETED` | `REJECTED` | `CANCELLED` |
|---|---|---|---|---|---|---|---|
| **`PLACED`** | `409` | **OP** (`200`) | `409` | `409` | `409` | **OP** (`200`, reason) | **CUST** (`200`, unpaid) |
| **`ACCEPTED`** | `409` | `409` | **OP** (`200`) | `409` | `409` | **OP** (`200`, reason) | `409` |
| **`PREPARING`** | `409` | `409` | `409` | **OP** (`200`) | `409` | `409` | `409` |
| **`READY`** | `409` | `409` | `409` | `409` | **OP** (`200` if `PAID`, else `409`) | `409` | `409` |
| **`COMPLETED`** | `409` | `409` | `409` | `409` | `409` | `409` | `409` |
| **`REJECTED`** | `409` | `409` | `409` | `409` | `409` | `409` | `409` |
| **`CANCELLED`** | `409` | `409` | `409` | `409` | `409` | `409` | `409` |

*Actor rules:* **OP** = `OPERATOR` only (`CUSTOMER` → `403`); **CUST** = owning `CUSTOMER` only (other `CUSTOMER` → `404`, `OPERATOR` → `403`).

```mermaid
stateDiagram-v2
    [*] --> PLACED
    PLACED --> ACCEPTED : OP accept
    PLACED --> REJECTED : OP reject + reason (restores stock)
    PLACED --> CANCELLED : CUST cancel (restores stock)
    ACCEPTED --> PREPARING : OP prepare
    ACCEPTED --> REJECTED : OP reject + reason (restores stock)
    PREPARING --> READY : OP ready
    READY --> COMPLETED : OP complete [paymentStatus == PAID]
    COMPLETED --> [*]
    REJECTED --> [*]
    CANCELLED --> [*]
```

---

## 2. Schema Additions & Additive Migration (`NFR-08`)

1. **`OrderStatus` enum:** add `PREPARING`, `READY`, `COMPLETED`, `REJECTED`, `CANCELLED`.
2. **`PaymentStatus` enum:** `UNPAID`, `PAID`, `FAILED`.
3. **`Order` columns:** `paymentStatus PaymentStatus @default(UNPAID)`, `paidAt DateTime?`, `paymentReference String?`, `rejectionReason String?`, `rejectedAt DateTime?`, `rejectedByOperatorId Int?`, `cancelledAt DateTime?`.
4. **`OrderStatusHistory` table:** `id`, `orderId`, `fromStatus OrderStatus?`, `toStatus OrderStatus`, `changedByUserId Int`, `reason String?`, `createdAt DateTime @default(now())`.
5. **`Product` columns & constraints:** `updatedAt DateTime @updatedAt`, `updatedByOperatorId Int?`, unique index on `LOWER(name)`, `CHECK (priceMinor > 0 AND stockQuantity >= 0)`.
6. **Backfill for existing Sprint 1 orders:**
   - Default `paymentStatus = 'UNPAID'`.
   - Insert `OrderStatusHistory(fromStatus=NULL, toStatus='PLACED', changedByUserId=customerId, createdAt=createdAt)` for every existing order, plus `(fromStatus='PLACED', toStatus='ACCEPTED', changedByUserId=acceptedByOperatorId, createdAt=acceptedAt)` where `acceptedAt IS NOT NULL`.

---

## 3. Concurrency & Atomicity Rules
- Every transition executes inside `prisma.$transaction` using `updateMany` with `WHERE id = :id AND status = :expectedStatus` (and `paymentStatus` guard on `pay`/`complete`).
- If `count === 0`, the transaction aborts and returns `409 Conflict` without modifying stock or writing `OrderStatusHistory`.
