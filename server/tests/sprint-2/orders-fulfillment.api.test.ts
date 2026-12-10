import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { getPrisma } from "../../src/prisma.js";
import { runSeed } from "../../prisma/seed.js";

const prisma = getPrisma();

describe("D2-08: F-08 Fulfillment Lifecycle PREPARING -> READY -> COMPLETED (AC-30..AC-33)", () => {
  const demoPassword =
    process.env.SEED_PASSWORD || process.env.DEMO_USER_PASSWORD || "password123";
  let operatorId: number;
  let customerAId: number;
  let prodId: number;
  let cookieA: string;
  let cookieB: string;
  let cookieOp: string;

  beforeAll(async () => {
    await prisma.$connect();
    await runSeed();

    const uOp = await prisma.user.findUnique({ where: { email: "operator1@example.com" } });
    const uA = await prisma.user.findUnique({ where: { email: "customer1@example.com" } });
    operatorId = uOp!.id;
    customerAId = uA!.id;

    const p = await prisma.product.create({
      data: {
        name: `F08 Fulfillment Tee ${Date.now()}`,
        priceMinor: 35000,
        stockQuantity: 30,
        isActive: true,
      },
    });
    prodId = p.id;

    const login = async (email: string) => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email, password: demoPassword });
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

  async function placeAndAcceptOrder(paymentStatus: "UNPAID" | "PAID" | "FAILED" = "UNPAID") {
    const createRes = await request(app)
      .post("/api/orders")
      .set("Cookie", cookieA)
      .send({ items: [{ productId: prodId, quantity: 1 }] });
    expect(createRes.status).toBe(201);
    const orderId = createRes.body.order.id as number;

    const acceptRes = await request(app)
      .patch(`/api/operator/orders/${orderId}/accept`)
      .set("Cookie", cookieOp);
    expect(acceptRes.status).toBe(200);

    if (paymentStatus !== "UNPAID") {
      await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentStatus,
          paidAt: paymentStatus === "PAID" ? new Date() : null,
          paymentReference: paymentStatus === "PAID" ? `SIM-${orderId}-TEST` : null,
        },
      });
    }

    return orderId;
  }

  it("[TEST-40][AC-30] advances ACCEPTED -> PREPARING -> READY -> COMPLETED when PAID and returns chronological statusHistory", async () => {
    const orderId = await placeAndAcceptOrder("PAID");

    const prepRes = await request(app)
      .post(`/api/operator/orders/${orderId}/prepare`)
      .set("Cookie", cookieOp);
    expect(prepRes.status).toBe(200);
    expect(prepRes.body.order.status).toBe("PREPARING");

    const readyRes = await request(app)
      .post(`/api/operator/orders/${orderId}/ready`)
      .set("Cookie", cookieOp);
    expect(readyRes.status).toBe(200);
    expect(readyRes.body.order.status).toBe("READY");

    const completeRes = await request(app)
      .post(`/api/operator/orders/${orderId}/complete`)
      .set("Cookie", cookieOp);
    expect(completeRes.status).toBe(200);
    expect(completeRes.body.order.status).toBe("COMPLETED");

    // Verify chronological statusHistory in GET /api/orders/:id
    const detailRes = await request(app)
      .get(`/api/orders/${orderId}`)
      .set("Cookie", cookieA);
    expect(detailRes.status).toBe(200);
    const history = detailRes.body.order.statusHistory;
    expect(Array.isArray(history)).toBe(true);
    expect(history.map((h: any) => h.toStatus)).toEqual([
      "PLACED",
      "ACCEPTED",
      "PREPARING",
      "READY",
      "COMPLETED",
    ]);
    expect(history[0].fromStatus).toBeNull();
    expect(history[0].changedByUserId).toBe(customerAId);
    expect(history[2].fromStatus).toBe("ACCEPTED");
    expect(history[2].changedByUserId).toBe(operatorId);
    expect(history[3].fromStatus).toBe("PREPARING");
    expect(history[4].fromStatus).toBe("READY");

    // Verify active queue includes non-PLACED active orders with ?scope=active
    const activeQueueRes = await request(app)
      .get("/api/operator/orders?scope=active")
      .set("Cookie", cookieOp);
    expect(activeQueueRes.status).toBe(200);
    const found = activeQueueRes.body.find((o: any) => o.id === orderId);
    expect(found).toBeDefined();
    expect(found.status).toBe("COMPLETED");
    expect(found.paymentStatus).toBe("PAID");
  });

  it("[TEST-41][AC-31] rejects skipped, backward, terminal transitions, bad IDs, and concurrent races", async () => {
    const orderId = await placeAndAcceptOrder("PAID");

    // Skip ACCEPTED -> ready (409)
    const skipRes = await request(app)
      .post(`/api/operator/orders/${orderId}/ready`)
      .set("Cookie", cookieOp);
    expect(skipRes.status).toBe(409);

    // Concurrent ACCEPTED -> prepare race -> one 200 and one 409
    const [p1, p2] = await Promise.all([
      request(app).post(`/api/operator/orders/${orderId}/prepare`).set("Cookie", cookieOp),
      request(app).post(`/api/operator/orders/${orderId}/prepare`).set("Cookie", cookieOp),
    ]);
    expect([p1.status, p2.status].sort()).toEqual([200, 409]);

    // Move to READY then attempt backward transition READY -> prepare (409)
    expect(
      (await request(app).post(`/api/operator/orders/${orderId}/ready`).set("Cookie", cookieOp)).status
    ).toBe(200);
    const backwardRes = await request(app)
      .post(`/api/operator/orders/${orderId}/prepare`)
      .set("Cookie", cookieOp);
    expect(backwardRes.status).toBe(409);

    // Move to COMPLETED then attempt terminal transition COMPLETED -> ready (409)
    expect(
      (await request(app).post(`/api/operator/orders/${orderId}/complete`).set("Cookie", cookieOp)).status
    ).toBe(200);
    const termRes = await request(app)
      .post(`/api/operator/orders/${orderId}/ready`)
      .set("Cookie", cookieOp);
    expect(termRes.status).toBe(409);

    // Non-integer ID -> 400; missing ID -> 404
    expect(
      (await request(app).post("/api/operator/orders/abc/prepare").set("Cookie", cookieOp)).status
    ).toBe(400);
    expect(
      (await request(app).post("/api/operator/orders/1.5/ready").set("Cookie", cookieOp)).status
    ).toBe(400);
    expect(
      (await request(app).post("/api/operator/orders/999999/complete").set("Cookie", cookieOp)).status
    ).toBe(404);
  });

  it("[TEST-42][AC-32] blocks READY -> COMPLETED with 409 when paymentStatus is UNPAID or FAILED", async () => {
    const unpaidOrderId = await placeAndAcceptOrder("UNPAID");
    expect(
      (await request(app).post(`/api/operator/orders/${unpaidOrderId}/prepare`).set("Cookie", cookieOp)).status
    ).toBe(200);
    expect(
      (await request(app).post(`/api/operator/orders/${unpaidOrderId}/ready`).set("Cookie", cookieOp)).status
    ).toBe(200);

    const unpaidComplete = await request(app)
      .post(`/api/operator/orders/${unpaidOrderId}/complete`)
      .set("Cookie", cookieOp);
    expect(unpaidComplete.status).toBe(409);
    expect(unpaidComplete.body.error).toBe("Order must be PAID before completion");

    const dbUnpaid = await prisma.order.findUnique({ where: { id: unpaidOrderId } });
    expect(dbUnpaid!.status).toBe("READY");

    // Check FAILED paymentStatus as well
    await prisma.order.update({
      where: { id: unpaidOrderId },
      data: { paymentStatus: "FAILED" },
    });
    const failedComplete = await request(app)
      .post(`/api/operator/orders/${unpaidOrderId}/complete`)
      .set("Cookie", cookieOp);
    expect(failedComplete.status).toBe(409);
    expect(failedComplete.body.error).toBe("Order must be PAID before completion");
  });

  it("[TEST-43][AC-33] enforces RBAC (401/403) on fulfillment POSTs and customer ownership (404) on GET detail", async () => {
    const orderId = await placeAndAcceptOrder("UNPAID");

    // Unauthenticated -> 401
    expect((await request(app).post(`/api/operator/orders/${orderId}/prepare`)).status).toBe(401);
    expect((await request(app).post(`/api/operator/orders/${orderId}/ready`)).status).toBe(401);
    expect((await request(app).post(`/api/operator/orders/${orderId}/complete`)).status).toBe(401);

    // Customer -> 403 on fulfillment endpoints
    expect(
      (await request(app).post(`/api/operator/orders/${orderId}/prepare`).set("Cookie", cookieA)).status
    ).toBe(403);
    expect(
      (await request(app).post(`/api/operator/orders/${orderId}/ready`).set("Cookie", cookieA)).status
    ).toBe(403);
    expect(
      (await request(app).post(`/api/operator/orders/${orderId}/complete`).set("Cookie", cookieA)).status
    ).toBe(403);

    // Other customer reading order detail & timeline -> 404
    const otherGet = await request(app).get(`/api/orders/${orderId}`).set("Cookie", cookieB);
    expect(otherGet.status).toBe(404);
  });
});
