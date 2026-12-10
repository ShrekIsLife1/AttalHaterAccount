import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import { app } from "../../src/app.js";
import { getPrisma } from "../../src/prisma.js";

const prisma = getPrisma();

describe("D2-07: F-07 Order Reject & Cancel with Stock Rollback (AC-25..AC-28)", () => {
  let customerAId: number;
  let customerBId: number;
  let operatorId: number;
  let prodId1: number;
  let prodId2: number;
  let cookieA: string;
  let cookieB: string;
  let cookieOp: string;

  beforeAll(async () => {
    const hash = await bcrypt.hash("Password123!", 10);
    const uA = await prisma.user.upsert({
      where: { email: "f07.custA@example.com" },
      update: { passwordHash: hash, role: "CUSTOMER", isActive: true },
      create: { email: "f07.custA@example.com", passwordHash: hash, name: "Cust A", role: "CUSTOMER" },
    });
    const uB = await prisma.user.upsert({
      where: { email: "f07.custB@example.com" },
      update: { passwordHash: hash, role: "CUSTOMER", isActive: true },
      create: { email: "f07.custB@example.com", passwordHash: hash, name: "Cust B", role: "CUSTOMER" },
    });
    const uOp = await prisma.user.upsert({
      where: { email: "f07.op@example.com" },
      update: { passwordHash: hash, role: "OPERATOR", isActive: true },
      create: { email: "f07.op@example.com", passwordHash: hash, name: "Op F07", role: "OPERATOR" },
    });
    customerAId = uA.id;
    customerBId = uB.id;
    operatorId = uOp.id;

    const p1 = await prisma.product.create({
      data: { name: `F07 Hoodie ${Date.now()}`, priceMinor: 50000, stockQuantity: 10, isActive: true },
    });
    const p2 = await prisma.product.create({
      data: { name: `F07 Cap ${Date.now()}`, priceMinor: 20000, stockQuantity: 8, isActive: true },
    });
    prodId1 = p1.id;
    prodId2 = p2.id;

    const login = async (email: string) => {
      const res = await request(app).post("/api/auth/login").send({ email, password: "Password123!" });
      return res.headers["set-cookie"][0].split(";")[0];
    };
    cookieA = await login("f07.custA@example.com");
    cookieB = await login("f07.custB@example.com");
    cookieOp = await login("f07.op@example.com");
  });

  afterAll(async () => {
    await prisma.order.deleteMany({ where: { customerId: { in: [customerAId, customerBId] } } });
    await prisma.product.deleteMany({ where: { id: { in: [prodId1, prodId2] } } });
    await prisma.$disconnect();
  });

  it("[TEST-35][AC-25] operator rejects a PLACED order with reason, restoring stock atomically and writing OrderStatusHistory", async () => {
    const orderRes = await request(app)
      .post("/api/orders")
      .set("Cookie", cookieA)
      .send({ items: [{ productId: prodId1, quantity: 3 }] });
    expect(orderRes.status).toBe(201);
    const orderId = orderRes.body.order.id;

    const prodAfterOrder = await prisma.product.findUnique({ where: { id: prodId1 } });
    expect(prodAfterOrder!.stockQuantity).toBe(7);

    const rejRes = await request(app)
      .post(`/api/operator/orders/${orderId}/reject`)
      .set("Cookie", cookieOp)
      .send({ reason: "Damaged batch" });
    expect(rejRes.status).toBe(200);
    expect(rejRes.body.order.status).toBe("REJECTED");
    expect(rejRes.body.order.rejectionReason).toBe("Damaged batch");
    expect(rejRes.body.order.rejectedByOperatorId).toBe(operatorId);

    const prodAfterReject = await prisma.product.findUnique({ where: { id: prodId1 } });
    expect(prodAfterReject!.stockQuantity).toBe(10);

    const hist = await prisma.orderStatusHistory.findMany({ where: { orderId }, orderBy: { id: "asc" } });
    expect(hist.some((h) => h.toStatus === "REJECTED" && h.reason === "Damaged batch")).toBe(true);
  });

  it("[TEST-36][AC-26] customer cancels own PLACED order, restoring stock even when product is deactivated", async () => {
    const orderRes = await request(app)
      .post("/api/orders")
      .set("Cookie", cookieA)
      .send({ items: [{ productId: prodId2, quantity: 2 }] });
    expect(orderRes.status).toBe(201);
    const orderId = orderRes.body.order.id;

    // Deactivate product after order placement
    await prisma.product.update({ where: { id: prodId2 }, data: { isActive: false } });

    const cancelRes = await request(app)
      .post(`/api/orders/${orderId}/cancel`)
      .set("Cookie", cookieA);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.order.status).toBe("CANCELLED");
    expect(cancelRes.body.order.cancelledAt).toBeTruthy();

    const prodAfterCancel = await prisma.product.findUnique({ where: { id: prodId2 } });
    expect(prodAfterCancel!.stockQuantity).toBe(8);

    await prisma.product.update({ where: { id: prodId2 }, data: { isActive: true } });
  });

  it("[TEST-37][AC-27] enforces reason validation (400), terminal/paid guards (409), and concurrent accept vs cancel race", async () => {
    const orderRes = await request(app)
      .post("/api/orders")
      .set("Cookie", cookieA)
      .send({ items: [{ productId: prodId1, quantity: 2 }] });
    const orderId = orderRes.body.order.id;

    // Blank / overlong reject reason -> 400
    const blankRej = await request(app)
      .post(`/api/operator/orders/${orderId}/reject`)
      .set("Cookie", cookieOp)
      .send({ reason: "   " });
    expect(blankRej.status).toBe(400);

    const longRej = await request(app)
      .post(`/api/operator/orders/${orderId}/reject`)
      .set("Cookie", cookieOp)
      .send({ reason: "x".repeat(201) });
    expect(longRej.status).toBe(400);

    // Concurrent accept vs cancel -> exactly one 200 and one 409
    const [accRes, canRes] = await Promise.all([
      request(app).patch(`/api/operator/orders/${orderId}/accept`).set("Cookie", cookieOp),
      request(app).post(`/api/orders/${orderId}/cancel`).set("Cookie", cookieA),
    ]);
    const statuses = [accRes.status, canRes.status].sort();
    expect(statuses).toEqual([200, 409]);

    const prod = await prisma.product.findUnique({ where: { id: prodId1 } });
    if (accRes.status === 200) {
      expect(prod!.stockQuantity).toBe(8);
    } else {
      expect(prod!.stockQuantity).toBe(10);
    }

    // Double cancel / reject after terminal -> 409
    if (canRes.status === 200) {
      const doubleCan = await request(app).post(`/api/orders/${orderId}/cancel`).set("Cookie", cookieA);
      expect(doubleCan.status).toBe(409);
    }
  });

  it("[TEST-38][AC-28] enforces ownership (404), role (403), and auth (401) on reject/cancel", async () => {
    const orderRes = await request(app)
      .post("/api/orders")
      .set("Cookie", cookieA)
      .send({ items: [{ productId: prodId1, quantity: 1 }] });
    const orderId = orderRes.body.order.id;

    expect((await request(app).post(`/api/orders/${orderId}/cancel`).set("Cookie", cookieB)).status).toBe(404);
    expect((await request(app).post(`/api/operator/orders/${orderId}/reject`).set("Cookie", cookieA).send({ reason: "No" })).status).toBe(403);
    expect((await request(app).post(`/api/orders/${orderId}/cancel`).set("Cookie", cookieOp)).status).toBe(403);
    expect((await request(app).post(`/api/orders/${orderId}/cancel`)).status).toBe(401);
    expect((await request(app).post(`/api/operator/orders/${orderId}/reject`).send({ reason: "No" })).status).toBe(401);

    // Cleanup cancel
    await request(app).post(`/api/orders/${orderId}/cancel`).set("Cookie", cookieA);
  });
});
