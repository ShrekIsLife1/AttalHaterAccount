-- Additive Sprint 2 lifecycle migration (NFR-08: strictly additive)

-- 1. Extend products with operator audit column and integrity constraints
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "updatedByOperatorId" INTEGER;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'products_updatedByOperatorId_fkey') THEN
    ALTER TABLE "products"
      ADD CONSTRAINT "products_updatedByOperatorId_fkey"
      FOREIGN KEY ("updatedByOperatorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'products_price_positive_check') THEN
    ALTER TABLE "products" ADD CONSTRAINT "products_price_positive_check" CHECK ("priceMinor" > 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'products_stock_nonneg_check') THEN
    ALTER TABLE "products" ADD CONSTRAINT "products_stock_nonneg_check" CHECK ("stockQuantity" >= 0);
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS "products_lower_name_key" ON "products" (LOWER("name"));

-- 2. Extend orders with paymentStatus, rejection, cancellation, and payment fields
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "paymentStatus" TEXT NOT NULL DEFAULT 'UNPAID';
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "paidAt" TIMESTAMP(3);
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "paymentReference" TEXT;
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "rejectionReason" TEXT;
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "rejectedAt" TIMESTAMP(3);
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "rejectedByOperatorId" INTEGER;
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "cancelledAt" TIMESTAMP(3);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_rejectedByOperatorId_fkey') THEN
    ALTER TABLE "orders"
      ADD CONSTRAINT "orders_rejectedByOperatorId_fkey"
      FOREIGN KEY ("rejectedByOperatorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_status_valid_check') THEN
    ALTER TABLE "orders"
      ADD CONSTRAINT "orders_status_valid_check"
      CHECK ("status" IN ('PLACED', 'ACCEPTED', 'PREPARING', 'READY', 'COMPLETED', 'REJECTED', 'CANCELLED'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_payment_status_valid_check') THEN
    ALTER TABLE "orders"
      ADD CONSTRAINT "orders_payment_status_valid_check"
      CHECK ("paymentStatus" IN ('UNPAID', 'PAID', 'FAILED'));
  END IF;
END $$;

-- 3. Create OrderStatusHistory table
CREATE TABLE IF NOT EXISTS "order_status_history" (
  "id" SERIAL NOT NULL,
  "orderId" INTEGER NOT NULL,
  "fromStatus" TEXT,
  "toStatus" TEXT NOT NULL,
  "changedByUserId" INTEGER NOT NULL,
  "reason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "order_status_history_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "order_status_history_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "order_status_history_changedByUserId_fkey" FOREIGN KEY ("changedByUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "order_status_history_orderId_idx" ON "order_status_history"("orderId");

-- 4. Backfill existing Sprint 1 orders into order_status_history (idempotent)
INSERT INTO "order_status_history" ("orderId", "fromStatus", "toStatus", "changedByUserId", "createdAt")
SELECT o."id", NULL, 'PLACED', o."customerId", o."createdAt"
FROM "orders" o
WHERE NOT EXISTS (
  SELECT 1 FROM "order_status_history" h WHERE h."orderId" = o."id" AND h."toStatus" = 'PLACED'
);

INSERT INTO "order_status_history" ("orderId", "fromStatus", "toStatus", "changedByUserId", "createdAt")
SELECT o."id", 'PLACED', 'ACCEPTED', o."acceptedByOperatorId", o."acceptedAt"
FROM "orders" o
WHERE o."acceptedAt" IS NOT NULL
  AND o."acceptedByOperatorId" IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM "order_status_history" h WHERE h."orderId" = o."id" AND h."toStatus" = 'ACCEPTED'
  );
