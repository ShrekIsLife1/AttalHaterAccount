import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { getPrisma } from "../../src/prisma.js";
import { runSeed } from "../../prisma/seed.js";

const prisma = getPrisma();

describe("D2-13: Sprint 3 E2E Analytics Journey (TEST-62 / F-10)", () => {
  const demoPassword = process.env.SEED_PASSWORD || "UniMerch2026!Demo";
  let prodId: number;
  let cookieCust: string;
  let cookieOp: string;

  beforeAll(async () => {
    await prisma.$connect();
    await runSeed();
    const login = async (email: string) => {
      const res = await request(app).post("/api/auth/login").send({ email, password: demoPassword });
      const cookies = res.headers["set-cookie"];
      return (Array.isArray(cookies) ? cookies[0] : cookies).split(";")[0];
    };
    cookieCust = await login("customer1@example.com");
    cookieOp = await login("operator1@example.com");

    const prodRes = await request(app)
      .post("/api/operator/products")
      .set("Cookie", cookieOp)
      .send({ name: `S3 Analytics Item ${Date.now()}`, priceMinor: 40000, stockQuantity: 50, isActive: true });
    expect(prodRes.status).toBe(201);
    prodId = prodRes.body.product.id;
  });

  afterAll(async () => {
    await prisma.orderItem.deleteMany({ where: { productId: prodId } });
    await prisma.product.deleteMany({ where: { id: prodId } });
    await prisma.$disconnect();
  });

  it("[TEST-62][AC-39][AC-40] reflects completed paid order, cancelled order, and rejected order accurately in /api/operator/analytics", async () => {
    const before = (await request(app).get("/api/operator/analytics").set("Cookie", cookieOp)).body.summary;

    // 1. Place -> Accept -> Pay -> Prepare -> Ready -> Complete (10 units = 400,000 satang)
    const o1 = (await request(app).post("/api/orders").set("Cookie", cookieCust).send({ items: [{ productId: prodId, quantity: 10 }] })).body.order.id;
    await request(app).patch(`/api/operator/orders/${o1}/accept`).set("Cookie", cookieOp);
    await request(app).post(`/api/orders/${o1}/pay`).set("Cookie", cookieCust).send({ outcome: "SUCCESS" });
    await request(app).post(`/api/operator/orders/${o1}/prepare`).set("Cookie", cookieOp);
    await request(app).post(`/api/operator/orders/${o1}/ready`).set("Cookie", cookieOp);
    await request(app).post(`/api/operator/orders/${o1}/complete`).set("Cookie", cookieOp);

    // 2. Place -> Cancel (3 units excluded)
    const o2 = (await request(app).post("/api/orders").set("Cookie", cookieCust).send({ items: [{ productId: prodId, quantity: 3 }] })).body.order.id;
    await request(app).post(`/api/orders/${o2}/cancel`).set("Cookie", cookieCust);

    // 3. Place -> Reject (1 unit excluded)
    const o3 = (await request(app).post("/api/orders").set("Cookie", cookieCust).send({ items: [{ productId: prodId, quantity: 1 }] })).body.order.id;
    await request(app).post(`/api/operator/orders/${o3}/reject`).set("Cookie", cookieOp).send({ reason: "E2E test" });

    const after = (await request(app).get("/api/operator/analytics").set("Cookie", cookieOp)).body.summary;
    expect(after.totalOrders).toBe(before.totalOrders + 3);
    expect(after.completedOrders).toBe(before.completedOrders + 1);
    expect(after.cancelledOrRejectedOrders).toBe(before.cancelledOrRejectedOrders + 2);
    expect(after.netRevenueMinor).toBe(before.netRevenueMinor + 400000);

    expect(after.topProducts.length).toBeLessThanOrEqual(5);
    expect(after.topProducts.length).toBeGreaterThanOrEqual(1);
    for (let i = 1; i < after.topProducts.length; i++) {
      expect(after.topProducts[i - 1].unitsSold).toBeGreaterThanOrEqual(after.topProducts[i].unitsSold);
    }
  });
});
