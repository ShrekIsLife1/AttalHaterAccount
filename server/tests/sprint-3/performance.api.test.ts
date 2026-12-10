import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import request from "supertest";
import { app } from "../../src/app.js";
import { getPrisma } from "../../src/prisma.js";
import { runSeed } from "../../prisma/seed.js";

const prisma = getPrisma();

function percentile(sorted: number[], p: number): number {
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(sorted.length - 1, idx))];
}

describe("FD-03: NFR-05 10-line Order Creation Latency Benchmark (N=20)", () => {
  const demoPassword =
    process.env.SEED_PASSWORD || process.env.DEMO_USER_PASSWORD || "password123";
  let cookieCust: string;
  let cookieOp: string;
  const createdProductIds: number[] = [];
  const createdOrderIds: number[] = [];

  beforeAll(async () => {
    await prisma.$connect();
    await runSeed();

    const login = async (email: string) => {
      const res = await request(app).post("/api/auth/login").send({ email, password: demoPassword });
      expect(res.status).toBe(200);
      const cookies = res.headers["set-cookie"];
      return (Array.isArray(cookies) ? cookies[0] : cookies).split(";")[0];
    };

    cookieCust = await login("customer1@example.com");
    cookieOp = await login("operator1@example.com");

    for (let i = 1; i <= 10; i++) {
      const pRes = await request(app)
        .post("/api/operator/products")
        .set("Cookie", cookieOp)
        .send({
          name: `NFR05 Bench ${i} ${Date.now()}`,
          priceMinor: 10000 + i * 100,
          stockQuantity: 50,
          isActive: true,
        });
      expect(pRes.status).toBe(201);
      createdProductIds.push(pRes.body.product.id);
    }
  });

  afterAll(async () => {
    if (createdOrderIds.length > 0) {
      await prisma.orderStatusHistory.deleteMany({ where: { orderId: { in: createdOrderIds } } });
      await prisma.orderItem.deleteMany({ where: { orderId: { in: createdOrderIds } } });
      await prisma.order.deleteMany({ where: { id: { in: createdOrderIds } } });
    }
    if (createdProductIds.length > 0) {
      await prisma.product.deleteMany({ where: { id: { in: createdProductIds } } });
    }
    await prisma.$disconnect();
  });

  it("measures N=20 10-line order creations and records median/p95 < 1000ms", async () => {
    const durations: number[] = [];
    const items = createdProductIds.map((productId) => ({ productId, quantity: 1 }));

    for (let i = 0; i < 20; i++) {
      const start = performance.now();
      const res = await request(app)
        .post("/api/orders")
        .set("Cookie", cookieCust)
        .send({ items });
      const elapsed = performance.now() - start;
      expect(res.status).toBe(201);
      createdOrderIds.push(res.body.order.id);
      durations.push(elapsed);
    }

    const sorted = [...durations].sort((a, b) => a - b);
    const medianMs = percentile(sorted, 50);
    const p95Ms = percentile(sorted, 95);
    const maxMs = sorted[sorted.length - 1];

    const outDir = path.resolve(process.cwd(), "../docs/final-delivery/evidence");
    fs.mkdirSync(outDir, { recursive: true });
    const report = [
      `NFR-05 Benchmark: POST /api/orders (10-line order creation)`,
      `Runs: 20 | Target: < 1000 ms`,
      `Method: Supertest against Express app + local PostgreSQL`,
      `Node: ${process.version} | Platform: ${process.platform} ${process.arch}`,
      `Median: ${medianMs.toFixed(2)} ms`,
      `P95: ${p95Ms.toFixed(2)} ms`,
      `Max: ${maxMs.toFixed(2)} ms`,
      `Result: ${p95Ms < 1000 ? "PASS" : "FAIL"}`,
    ].join("\n");
    fs.writeFileSync(path.join(outDir, "nfr05-latency.txt"), report + "\n", "utf-8");

    expect(medianMs).toBeLessThan(1000);
    expect(p95Ms).toBeLessThan(1000);
  });
});
