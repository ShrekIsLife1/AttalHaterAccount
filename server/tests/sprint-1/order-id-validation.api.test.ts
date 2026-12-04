import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { getPrisma } from "../../src/prisma.js";
import { runSeed } from "../../prisma/seed.js";

const prisma = getPrisma();

describe("Issue #84 / L6-09.2: Strict positive integer order ID validation (F-04, F-05)", () => {
  let customerCookie: string;
  let operatorCookie: string;
  let placedOrderId: number;

  beforeAll(async () => {
    await prisma.$connect();
    await runSeed();

    const custLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: "customer1@example.com", password: "password123" });
    customerCookie = custLogin.headers["set-cookie"][0];

    const opLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: "operator1@example.com", password: "password123" });
    operatorCookie = opLogin.headers["set-cookie"][0];

    const product = await prisma.product.findFirst({
      where: { isActive: true, stockQuantity: { gt: 2 } },
    });
    expect(product).not.toBeNull();

    const orderRes = await request(app)
      .post("/api/orders")
      .set("Cookie", customerCookie)
      .send({ items: [{ productId: product!.id, quantity: 1 }] });
    expect(orderRes.status).toBe(201);
    placedOrderId = orderRes.body.order.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("rejects fractional and non-integer order IDs on GET /api/orders/:id with HTTP 400", async () => {
    for (const badId of [`${placedOrderId}.5`, "1.5", "1e30", "Infinity", "0", "-1", "abc", "999999999999"]) {
      const res = await request(app)
        .get(`/api/orders/${badId}`)
        .set("Cookie", customerCookie);

      expect(res.status, `Expected 400 for GET /api/orders/${badId}, got ${res.status}`).toBe(400);
      expect(res.body).toEqual({ error: "Invalid order ID" });
    }
  });

  it("rejects fractional and non-integer order IDs on PATCH /api/operator/orders/:id/accept with HTTP 400 and keeps order PLACED", async () => {
    for (const badId of [`${placedOrderId}.5`, "1e30", "Infinity", "0", "-1", "abc"]) {
      const res = await request(app)
        .patch(`/api/operator/orders/${badId}/accept`)
        .set("Cookie", operatorCookie);

      expect(res.status, `Expected 400 for PATCH /api/operator/orders/${badId}/accept, got ${res.status}`).toBe(400);
      expect(res.body).toEqual({ error: "Invalid order ID" });
    }

    const dbOrder = await prisma.order.findUnique({ where: { id: placedOrderId } });
    expect(dbOrder?.status).toBe("PLACED");
  });
});
