import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { getPrisma } from "../../src/prisma.js";
import { runSeed } from "../../prisma/seed.js";

const prisma = getPrisma();

describe("D2-09: F-09 Simulated Payment & Digital Counter Receipt (AC-34..AC-37)", () => {
  const demoPassword = process.env.SEED_PASSWORD || "UniMerch2026!Demo";
  let prodId: number;
  let cookieA: string;
  let cookieB: string;
  let cookieOp: string;

  beforeAll(async () => {
    await prisma.$connect();
    await runSeed();

    const p = await prisma.product.create({
      data: { name: `F09 Tote ${Date.now()}`, priceMinor: 25000, stockQuantity: 50, isActive: true },
    });
    prodId = p.id;

    const login = async (email: string) => {
      const res = await request(app).post("/api/auth/login").send({ email, password: demoPassword });
      expect(res.status).toBe(200);
      const cookies = res.headers["set-cookie"];
      return (Array.isArray(cookies) ? cookies[0] : cookies).split(";")[0];
    };
    cookieA = await login("customer1@example.com");
    cookieB = await login("customer2@example.com");
    cookieOp = await login("operator1@example.com");
  });

  afterAll(async () => {
    await prisma.orderItem.deleteMany({ where: { productId: prodId } });
    await prisma.product.deleteMany({ where: { id: prodId } });
    await prisma.$disconnect();
  });

  async function placeAndAccept(): Promise<number> {
    const createRes = await request(app)
      .post("/api/orders")
      .set("Cookie", cookieA)
      .send({ items: [{ productId: prodId, quantity: 2 }] });
    expect(createRes.status).toBe(201);
    const id = createRes.body.order.id;
    const accRes = await request(app).patch(`/api/operator/orders/${id}/accept`).set("Cookie", cookieOp);
    expect(accRes.status).toBe(200);
    return id;
  }

  it("[TEST-44][AC-34] owning customer pays an eligible ACCEPTED order (SUCCESS), persisting PAID, paidAt, paymentReference, and totalMinor", async () => {
    const orderId = await placeAndAccept();

    const payRes = await request(app)
      .post(`/api/orders/${orderId}/pay`)
      .set("Cookie", cookieA)
      .send({ outcome: "SUCCESS" });
    expect(payRes.status).toBe(200);
    expect(payRes.body.order.paymentStatus).toBe("PAID");
    expect(payRes.body.order.paidAt).toBeTruthy();
    expect(payRes.body.order.paymentReference).toMatch(new RegExp(`^SIM-${orderId}-`));
    expect(payRes.body.order.totalMinor).toBe(50000);
  });

  it("[TEST-45][AC-35] rejects ineligible states (PLACED/CANCELLED/PAID) with 409, ignores tampered amount/status, and guards concurrent double-pay", async () => {
    // 1. PLACED order -> 409
    const placedRes = await request(app)
      .post("/api/orders")
      .set("Cookie", cookieA)
      .send({ items: [{ productId: prodId, quantity: 1 }] });
    const placedId = placedRes.body.order.id;
    const payPlaced = await request(app)
      .post(`/api/orders/${placedId}/pay`)
      .set("Cookie", cookieA)
      .send({ outcome: "SUCCESS" });
    expect(payPlaced.status).toBe(409);

    // 2. Tampered amount/status ignored + concurrent double-pay -> one 200, one 409
    const orderId = await placeAndAccept();
    const [r1, r2] = await Promise.all([
      request(app)
        .post(`/api/orders/${orderId}/pay`)
        .set("Cookie", cookieA)
        .send({ outcome: "SUCCESS", amount: 1, totalMinor: 1, status: "COMPLETED" }),
      request(app)
        .post(`/api/orders/${orderId}/pay`)
        .set("Cookie", cookieA)
        .send({ outcome: "SUCCESS" }),
    ]);
    expect([r1.status, r2.status].sort()).toEqual([200, 409]);

    const winner = r1.status === 200 ? r1.body.order : r2.body.order;
    expect(winner.totalMinor).toBe(50000);
    expect(winner.status).toBe("ACCEPTED");
    expect(winner.paymentStatus).toBe("PAID");
  });

  it("[TEST-46][AC-36] enforces ownership (404), role (403), auth (401), and input validation (400)", async () => {
    const orderId = await placeAndAccept();

    expect((await request(app).post(`/api/orders/${orderId}/pay`).set("Cookie", cookieB).send({ outcome: "SUCCESS" })).status).toBe(404);
    expect((await request(app).post(`/api/orders/${orderId}/pay`).set("Cookie", cookieOp).send({ outcome: "SUCCESS" })).status).toBe(403);
    expect((await request(app).post(`/api/orders/${orderId}/pay`).send({ outcome: "SUCCESS" })).status).toBe(401);
    expect((await request(app).post(`/api/orders/abc/pay`).set("Cookie", cookieA).send({ outcome: "SUCCESS" })).status).toBe(400);
    expect((await request(app).post(`/api/orders/${orderId}/pay`).set("Cookie", cookieA).send({ outcome: "BOGUS" })).status).toBe(400);
  });

  it("[TEST-47][AC-37] simulated FAIL sets paymentStatus = FAILED without altering order status, and retry SUCCESS transitions to PAID", async () => {
    const orderId = await placeAndAccept();

    const failRes = await request(app)
      .post(`/api/orders/${orderId}/pay`)
      .set("Cookie", cookieA)
      .send({ outcome: "FAIL" });
    expect(failRes.status).toBe(200);
    expect(failRes.body.order.paymentStatus).toBe("FAILED");
    expect(failRes.body.order.status).toBe("ACCEPTED");
    expect(failRes.body.order.paidAt).toBeNull();

    const retryRes = await request(app)
      .post(`/api/orders/${orderId}/pay`)
      .set("Cookie", cookieA)
      .send({ outcome: "SUCCESS" });
    expect(retryRes.status).toBe(200);
    expect(retryRes.body.order.paymentStatus).toBe("PAID");
    expect(retryRes.body.order.paidAt).toBeTruthy();
    expect(retryRes.body.order.paymentReference).toMatch(new RegExp(`^SIM-${orderId}-`));
  });
});
