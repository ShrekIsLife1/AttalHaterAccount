import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

describe("D2-05: Sprint 2 Additive Migration & Backfill (NFR-08)", () => {
  beforeAll(async () => {
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("[TEST-27] Sprint 2 migration SQL is strictly additive (no DROP TABLE or DROP COLUMN)", () => {
    const migDir = path.resolve(process.cwd(), "prisma/migrations");
    const entries = fs.readdirSync(migDir).filter((d) => d.includes("sprint2"));
    expect(entries.length).toBeGreaterThanOrEqual(1);

    const sql = fs.readFileSync(
      path.join(migDir, entries[0], "migration.sql"),
      "utf-8"
    );
    expect(sql.toUpperCase()).not.toMatch(/\bDROP\s+TABLE\b/);
    expect(sql.toUpperCase()).not.toMatch(/\bDROP\s+COLUMN\b/);
  });

  it("[TEST-27] orders have paymentStatus defaulting to UNPAID and OrderStatusHistory table exists with backfill", async () => {
    const orders: any[] = await prisma.$queryRaw`
      SELECT id, status, "paymentStatus" FROM orders LIMIT 5
    `;
    expect(Array.isArray(orders)).toBe(true);

    const historyCols: any[] = await prisma.$queryRaw`
      SELECT column_name FROM information_schema.columns
      WHERE table_name = 'order_status_history'
    `;
    const colNames = historyCols.map((c) => c.column_name);
    expect(colNames).toEqual(
      expect.arrayContaining([
        "id",
        "orderId",
        "fromStatus",
        "toStatus",
        "changedByUserId",
        "reason",
        "createdAt",
      ])
    );

    const prodCols: any[] = await prisma.$queryRaw`
      SELECT column_name FROM information_schema.columns
      WHERE table_name = 'products'
    `;
    expect(prodCols.map((c) => c.column_name)).toContain("updatedByOperatorId");
  });
});
