import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { getPrisma } from "../../src/prisma.js";
import { runSeed } from "../../prisma/seed.js";

const prisma = getPrisma();

function assertSafeErrorResponse(body: any) {
  expect(body).toHaveProperty("error");
  expect(typeof body.error).toBe("string");
  const serialized = JSON.stringify(body);
  expect(serialized).not.toMatch(/at\s+\w+\s+\(/);
  expect(serialized).not.toMatch(/prisma/i);
  expect(serialized).not.toMatch(/passwordHash/i);
  expect(serialized).not.toMatch(/SELECT\s+/i);
}

describe("D2-10 / TEST-49: Sprint 2 Full Role & Permission Matrix & Hardening (NFR-01, NFR-07, BR-08)", () => {
  const demoPassword =
    process.env.SEED_PASSWORD || process.env.DEMO_USER_PASSWORD || "password123";
  let cookieCustA: string;
  let cookieCustB: string;
  let cookieOp: string;
  let prodId: number;

  beforeAll(async () => {
    await prisma.$connect();
    await runSeed();

    const p = await prisma.product.create({
      data: {
        name: `S2 Matrix Product ${Date.now()}`,
        priceMinor: 42000,
        stockQuantity: 40,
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

    cookieCustA = await login("customer1@example.com");
    cookieCustB = await login("customer2@example.com");
    cookieOp = await login("operator1@example.com");
  });

  afterAll(async () => {
    await prisma.orderItem.deleteMany({ where: { productId: prodId } });
    await prisma.product.deleteMany({ where: { id: prodId } });
    await prisma.$disconnect();
  });

  async function createCustomerAOrder(): Promise<number> {
    const res = await request(app)
      .post("/api/orders")
      .set("Cookie", cookieCustA)
      .send({ items: [{ productId: prodId, quantity: 1 }] });
    expect(res.status).toBe(201);
    return res.body.order.id as number;
  }

  it("[TEST-49][Matrix 1/3] verifies 401/403/400/200/201 across all F-06 /api/operator/products endpoints", async () => {
    // GET /api/operator/products
    const anonGet = await request(app).get("/api/operator/products");
    expect(anonGet.status).toBe(401);
    assertSafeErrorResponse(anonGet.body);

    const custGet = await request(app)
      .get("/api/operator/products")
      .set("Cookie", cookieCustA);
    expect(custGet.status).toBe(403);
    assertSafeErrorResponse(custGet.body);

    const opGet = await request(app)
      .get("/api/operator/products")
      .set("Cookie", cookieOp);
    expect(opGet.status).toBe(200);

    // POST /api/operator/products
    const payload = {
      name: `S2 Matrix Item ${Date.now()}`,
      priceMinor: 15000,
      stockQuantity: 10,
      isActive: true,
    };
    const anonPost = await request(app).post("/api/operator/products").send(payload);
    expect(anonPost.status).toBe(401);

    const custPost = await request(app)
      .post("/api/operator/products")
      .set("Cookie", cookieCustA)
      .send(payload);
    expect(custPost.status).toBe(403);

    const opPost = await request(app)
      .post("/api/operator/products")
      .set("Cookie", cookieOp)
      .send(payload);
    expect(opPost.status).toBe(201);
    const createdId = opPost.body.product.id as number;

    // PATCH /api/operator/products/:id
    const anonPatch = await request(app)
      .patch(`/api/operator/products/${createdId}`)
      .send({ priceMinor: 18000 });
    expect(anonPatch.status).toBe(401);

    const custPatch = await request(app)
      .patch(`/api/operator/products/${createdId}`)
      .set("Cookie", cookieCustA)
      .send({ priceMinor: 18000 });
    expect(custPatch.status).toBe(403);

    for (const badId of ["abc", "1.5", "0", "-1", "1e30"]) {
      const badPatch = await request(app)
        .patch(`/api/operator/products/${badId}`)
        .set("Cookie", cookieOp)
        .send({ priceMinor: 18000 });
      expect(badPatch.status).toBe(400);
      assertSafeErrorResponse(badPatch.body);
    }

    const opPatch = await request(app)
      .patch(`/api/operator/products/${createdId}`)
      .set("Cookie", cookieOp)
      .send({ priceMinor: 18000 });
    expect(opPatch.status).toBe(200);

    await prisma.product.delete({ where: { id: createdId } });
  });

  it("[TEST-49][Matrix 2/3] verifies 401/403/404/400/200 across F-07 (/cancel, /reject) and F-08 (/prepare, /ready, /complete)", async () => {
    const orderCancelId = await createCustomerAOrder();
    const orderRejectId = await createCustomerAOrder();
    const orderFulfillId = await createCustomerAOrder();

    // POST /api/orders/:id/cancel
    expect((await request(app).post(`/api/orders/${orderCancelId}/cancel`)).status).toBe(401);
    expect(
      (await request(app).post(`/api/orders/${orderCancelId}/cancel`).set("Cookie", cookieOp)).status
    ).toBe(403);
    expect(
      (await request(app).post(`/api/orders/${orderCancelId}/cancel`).set("Cookie", cookieCustB)).status
    ).toBe(404);
    expect(
      (await request(app).post(`/api/orders/1.5/cancel`).set("Cookie", cookieCustA)).status
    ).toBe(400);
    expect(
      (await request(app).post(`/api/orders/${orderCancelId}/cancel`).set("Cookie", cookieCustA)).status
    ).toBe(200);

    // POST /api/operator/orders/:id/reject
    expect(
      (await request(app).post(`/api/operator/orders/${orderRejectId}/reject`).send({ reason: "No" })).status
    ).toBe(401);
    expect(
      (
        await request(app)
          .post(`/api/operator/orders/${orderRejectId}/reject`)
          .set("Cookie", cookieCustA)
          .send({ reason: "No" })
      ).status
    ).toBe(403);
    expect(
      (
        await request(app)
          .post(`/api/operator/orders/1e30/reject`)
          .set("Cookie", cookieOp)
          .send({ reason: "No" })
      ).status
    ).toBe(400);
    expect(
      (
        await request(app)
          .post(`/api/operator/orders/${orderRejectId}/reject`)
          .set("Cookie", cookieOp)
          .send({ reason: "Damaged" })
      ).status
    ).toBe(200);

    // Accept then probe prepare/ready/complete across anon, cust, op, malformed ID
    expect(
      (await request(app).patch(`/api/operator/orders/${orderFulfillId}/accept`).set("Cookie", cookieOp)).status
    ).toBe(200);

    for (const step of ["prepare", "ready", "complete"]) {
      const anonRes = await request(app).post(`/api/operator/orders/${orderFulfillId}/${step}`);
      expect(anonRes.status).toBe(401);
      assertSafeErrorResponse(anonRes.body);

      const custRes = await request(app)
        .post(`/api/operator/orders/${orderFulfillId}/${step}`)
        .set("Cookie", cookieCustA);
      expect(custRes.status).toBe(403);
      assertSafeErrorResponse(custRes.body);

      const badIdRes = await request(app)
        .post(`/api/operator/orders/abc/${step}`)
        .set("Cookie", cookieOp);
      expect(badIdRes.status).toBe(400);
      assertSafeErrorResponse(badIdRes.body);

      const missingRes = await request(app)
        .post(`/api/operator/orders/999999/${step}`)
        .set("Cookie", cookieOp);
      expect(missingRes.status).toBe(404);
      assertSafeErrorResponse(missingRes.body);
    }

    // Complete unpaid -> 409; Pay -> 200; Complete paid -> 200
    expect(
      (await request(app).post(`/api/operator/orders/${orderFulfillId}/prepare`).set("Cookie", cookieOp)).status
    ).toBe(200);
    expect(
      (await request(app).post(`/api/operator/orders/${orderFulfillId}/ready`).set("Cookie", cookieOp)).status
    ).toBe(200);
    const unpaidComplete = await request(app)
      .post(`/api/operator/orders/${orderFulfillId}/complete`)
      .set("Cookie", cookieOp);
    expect(unpaidComplete.status).toBe(409);
    assertSafeErrorResponse(unpaidComplete.body);

    expect(
      (
        await request(app)
          .post(`/api/orders/${orderFulfillId}/pay`)
          .set("Cookie", cookieCustA)
          .send({ outcome: "SUCCESS" })
      ).status
    ).toBe(200);
    expect(
      (await request(app).post(`/api/operator/orders/${orderFulfillId}/complete`).set("Cookie", cookieOp)).status
    ).toBe(200);
  });

  it("[TEST-49][Matrix 3/3] enforces ownership/role/hardening on F-09 /pay, GET /orders/:id, and POST /orders invalid productId", async () => {
    const orderId = await createCustomerAOrder();
    expect(
      (await request(app).patch(`/api/operator/orders/${orderId}/accept`).set("Cookie", cookieOp)).status
    ).toBe(200);

    // GET /api/orders/:id
    expect((await request(app).get(`/api/orders/${orderId}`)).status).toBe(401);
    expect((await request(app).get(`/api/orders/${orderId}`).set("Cookie", cookieCustB)).status).toBe(404);
    expect((await request(app).get(`/api/orders/${orderId}`).set("Cookie", cookieCustA)).status).toBe(200);
    expect((await request(app).get(`/api/orders/${orderId}`).set("Cookie", cookieOp)).status).toBe(200);

    // POST /api/orders/:id/pay
    expect((await request(app).post(`/api/orders/${orderId}/pay`).send({ outcome: "SUCCESS" })).status).toBe(401);
    expect(
      (await request(app).post(`/api/orders/${orderId}/pay`).set("Cookie", cookieOp).send({ outcome: "SUCCESS" })).status
    ).toBe(403);
    expect(
      (await request(app).post(`/api/orders/${orderId}/pay`).set("Cookie", cookieCustB).send({ outcome: "SUCCESS" })).status
    ).toBe(404);

    // Malformed order productId (decimal / INT4 overflow) returns 400 without Prisma 500 leak
    for (const badProductId of [1.5, 1e30, 0, -5]) {
      const badOrder = await request(app)
        .post("/api/orders")
        .set("Cookie", cookieCustA)
        .send({ items: [{ productId: badProductId, quantity: 1 }] });
      expect(badOrder.status).toBe(400);
      assertSafeErrorResponse(badOrder.body);
    }

    // Pay & complete cleanup
    expect(
      (await request(app).post(`/api/orders/${orderId}/pay`).set("Cookie", cookieCustA).send({ outcome: "SUCCESS" })).status
    ).toBe(200);
  });
});
