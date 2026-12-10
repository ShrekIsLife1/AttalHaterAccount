import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { getPrisma } from "../../src/prisma.js";
import { runSeed } from "../../prisma/seed.js";

const prisma = getPrisma();

describe("FD-05: Full Sprint 1-3 API Lifecycle & Rule Rejection", () => {
  const demoPassword =
    process.env.SEED_PASSWORD || process.env.DEMO_USER_PASSWORD || "password123";
  let cookieCust: string;
  let cookieOp: string;
  let productId: number;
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

    const pRes = await request(app)
      .post("/api/operator/products")
      .set("Cookie", cookieOp)
      .send({
        name: `Lifecycle Tee ${Date.now()}`,
        priceMinor: 25000, // 250.00 THB
        stockQuantity: 10,
        isActive: true,
      });
    expect(pRes.status).toBe(201);
    productId = pRes.body.product.id;
  });

  afterAll(async () => {
    if (createdOrderIds.length > 0) {
      await prisma.orderStatusHistory.deleteMany({ where: { orderId: { in: createdOrderIds } } });
      await prisma.orderItem.deleteMany({ where: { orderId: { in: createdOrderIds } } });
      await prisma.order.deleteMany({ where: { id: { in: createdOrderIds } } });
    }
    if (productId) {
      await prisma.product.delete({ where: { id: productId } }).catch(() => {});
    }
    await prisma.$disconnect();
  });

  it("completes place -> accept -> pay -> prepare -> ready -> complete, verifies revenue delta, and rejects unpaid completion (409)", async () => {
    const beforeStats = await request(app).get("/api/operator/analytics").set("Cookie", cookieOp);
    expect(beforeStats.status).toBe(200);
    const baselineRevenue: number = beforeStats.body.summary.netRevenueMinor;

    // Place 2 x 25000 = 50000 minor
    const placeRes = await request(app)
      .post("/api/orders")
      .set("Cookie", cookieCust)
      .send({ items: [{ productId, quantity: 2 }] });
    expect(placeRes.status).toBe(201);
    const orderId: number = placeRes.body.order.id;
    createdOrderIds.push(orderId);

    const accRes = await request(app)
      .patch(`/api/operator/orders/${orderId}/accept`)
      .set("Cookie", cookieOp);
    expect(accRes.status).toBe(200);

    const prepBeforePay = await request(app)
      .post(`/api/operator/orders/${orderId}/prepare`)
      .set("Cookie", cookieOp);
    expect(prepBeforePay.status).toBe(200);

    const readyBeforePay = await request(app)
      .post(`/api/operator/orders/${orderId}/ready`)
      .set("Cookie", cookieOp);
    expect(readyBeforePay.status).toBe(200);

    // Rule rejection: cannot complete an UNPAID order -> 409, state unchanged
    const unpaidComplete = await request(app)
      .post(`/api/operator/orders/${orderId}/complete`)
      .set("Cookie", cookieOp);
    expect(unpaidComplete.status).toBe(409);

    const refetchBeforePay = await request(app).get(`/api/orders/${orderId}`).set("Cookie", cookieCust);
    expect(refetchBeforePay.status).toBe(200);
    expect(refetchBeforePay.body.order.status).toBe("READY");

    // Pay & complete
    const payRes = await request(app)
      .post(`/api/orders/${orderId}/pay`)
      .set("Cookie", cookieCust)
      .send({ outcome: "SUCCESS" });
    expect(payRes.status).toBe(200);
    expect(payRes.body.order.paymentStatus).toBe("PAID");

    const compRes = await request(app)
      .post(`/api/operator/orders/${orderId}/complete`)
      .set("Cookie", cookieOp);
    expect(compRes.status).toBe(200);
    expect(compRes.body.order.status).toBe("COMPLETED");

    // Re-fetch persisted order
    const persisted = await request(app).get(`/api/orders/${orderId}`).set("Cookie", cookieCust);
    expect(persisted.status).toBe(200);
    expect(persisted.body.order.status).toBe("COMPLETED");
    expect(persisted.body.order.totalMinor).toBe(50000);

    // Hand-computed revenue delta: 2 * 25000 = 50000 minor
    const afterStats = await request(app).get("/api/operator/analytics").set("Cookie", cookieOp);
    expect(afterStats.status).toBe(200);
    expect(afterStats.body.summary.netRevenueMinor).toBe(baselineRevenue + 50000);
  });
});
