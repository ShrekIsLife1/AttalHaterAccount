import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { getPrisma } from "../../src/prisma.js";
import { runSeed } from "../../prisma/seed.js";

const prisma = getPrisma();

describe("D2-10 / TEST-50: Cross-Feature Sprint 2 API End-to-End Journeys (F-06..F-09)", () => {
  const demoPassword =
    process.env.SEED_PASSWORD || process.env.DEMO_USER_PASSWORD || "password123";
  let cookieCust: string;
  let cookieOp: string;
  const createdProductIds: number[] = [];

  beforeAll(async () => {
    await prisma.$connect();
    await runSeed();

    const login = async (email: string) => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email, password: demoPassword });
      expect(res.status).toBe(200);
      const cookies = res.headers["set-cookie"];
      return (Array.isArray(cookies) ? cookies[0] : cookies).split(";")[0];
    };

    cookieCust = await login("customer1@example.com");
    cookieOp = await login("operator1@example.com");
  });

  afterAll(async () => {
    if (createdProductIds.length > 0) {
      await prisma.orderItem.deleteMany({ where: { productId: { in: createdProductIds } } });
      await prisma.product.deleteMany({ where: { id: { in: createdProductIds } } });
    }
    await prisma.$disconnect();
  });

  it("[TEST-50][Journey 1] catalog CRUD -> order -> price change snapshot -> accept -> pay fail/retry -> prepare -> ready -> complete", async () => {
    // 1. Operator creates product
    const prodRes = await request(app)
      .post("/api/operator/products")
      .set("Cookie", cookieOp)
      .send({
        name: `E2E S2 Jacket ${Date.now()}`,
        description: "Sprint 2 E2E jacket",
        priceMinor: 40000,
        stockQuantity: 10,
        isActive: true,
      });
    expect(prodRes.status).toBe(201);
    const productId = prodRes.body.product.id as number;
    createdProductIds.push(productId);

    // 2. Customer places order for qty 2 (total = 80000, stock -> 8)
    const placeRes = await request(app)
      .post("/api/orders")
      .set("Cookie", cookieCust)
      .send({ items: [{ productId, quantity: 2 }] });
    expect(placeRes.status).toBe(201);
    const orderId = placeRes.body.order.id as number;
    expect(placeRes.body.order.totalMinor).toBe(80000);
    expect(placeRes.body.order.paymentStatus).toBe("UNPAID");

    // 3. Operator edits product price to 55000 (snapshot on historical order must stay 40000 / 80000)
    const patchRes = await request(app)
      .patch(`/api/operator/products/${productId}`)
      .set("Cookie", cookieOp)
      .send({ priceMinor: 55000 });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.product.priceMinor).toBe(55000);

    // 4. Operator accepts, prepares, marks ready
    expect(
      (await request(app).patch(`/api/operator/orders/${orderId}/accept`).set("Cookie", cookieOp)).status
    ).toBe(200);

    // Customer cannot cancel once ACCEPTED (409)
    expect(
      (await request(app).post(`/api/orders/${orderId}/cancel`).set("Cookie", cookieCust)).status
    ).toBe(409);

    expect(
      (await request(app).post(`/api/operator/orders/${orderId}/prepare`).set("Cookie", cookieOp)).status
    ).toBe(200);
    expect(
      (await request(app).post(`/api/operator/orders/${orderId}/ready`).set("Cookie", cookieOp)).status
    ).toBe(200);

    // 5. Completing while UNPAID is blocked (409)
    const unpaidComplete = await request(app)
      .post(`/api/operator/orders/${orderId}/complete`)
      .set("Cookie", cookieOp);
    expect(unpaidComplete.status).toBe(409);
    expect(unpaidComplete.body.error).toBe("Order must be PAID before completion");

    // 6. Customer simulated payment FAIL then retry SUCCESS
    const failRes = await request(app)
      .post(`/api/orders/${orderId}/pay`)
      .set("Cookie", cookieCust)
      .send({ outcome: "FAIL" });
    expect(failRes.status).toBe(200);
    expect(failRes.body.order.paymentStatus).toBe("FAILED");

    const payRes = await request(app)
      .post(`/api/orders/${orderId}/pay`)
      .set("Cookie", cookieCust)
      .send({ outcome: "SUCCESS" });
    expect(payRes.status).toBe(200);
    expect(payRes.body.order.paymentStatus).toBe("PAID");
    expect(payRes.body.order.paymentReference).toMatch(new RegExp(`^SIM-${orderId}-`));

    // 7. Operator completes order
    const completeRes = await request(app)
      .post(`/api/operator/orders/${orderId}/complete`)
      .set("Cookie", cookieOp);
    expect(completeRes.status).toBe(200);
    expect(completeRes.body.order.status).toBe("COMPLETED");

    // 8. Final DB & GET detail invariant checks
    const detailRes = await request(app)
      .get(`/api/orders/${orderId}`)
      .set("Cookie", cookieCust);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.order.totalMinor).toBe(80000);
    expect(detailRes.body.order.items[0].unitPriceAtOrder).toBe(40000);
    expect(detailRes.body.order.statusHistory.map((h: any) => h.toStatus)).toEqual([
      "PLACED",
      "ACCEPTED",
      "PREPARING",
      "READY",
      "COMPLETED",
    ]);

    const dbProd = await prisma.product.findUnique({ where: { id: productId } });
    expect(dbProd!.stockQuantity).toBe(8);
  });

  it("[TEST-50][Journey 2] customer places order -> product deactivated -> customer cancels with atomic stock restore", async () => {
    const prodRes = await request(app)
      .post("/api/operator/products")
      .set("Cookie", cookieOp)
      .send({
        name: `E2E Cancel Cap ${Date.now()}`,
        priceMinor: 20000,
        stockQuantity: 7,
        isActive: true,
      });
    expect(prodRes.status).toBe(201);
    const productId = prodRes.body.product.id as number;
    createdProductIds.push(productId);

    const placeRes = await request(app)
      .post("/api/orders")
      .set("Cookie", cookieCust)
      .send({ items: [{ productId, quantity: 3 }] });
    expect(placeRes.status).toBe(201);
    const orderId = placeRes.body.order.id as number;

    // Operator soft-deactivates product
    expect(
      (
        await request(app)
          .patch(`/api/operator/products/${productId}`)
          .set("Cookie", cookieOp)
          .send({ isActive: false })
      ).status
    ).toBe(200);

    // Customer cancels order while product is inactive -> stock restores to 7
    const cancelRes = await request(app)
      .post(`/api/orders/${orderId}/cancel`)
      .set("Cookie", cookieCust);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.order.status).toBe("CANCELLED");

    const dbProd = await prisma.product.findUnique({ where: { id: productId } });
    expect(dbProd!.stockQuantity).toBe(7);

    const detailRes = await request(app)
      .get(`/api/orders/${orderId}`)
      .set("Cookie", cookieCust);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.order.statusHistory.map((h: any) => h.toStatus)).toEqual([
      "PLACED",
      "CANCELLED",
    ]);
  });

  it("[TEST-50][Journey 3] customer places order -> operator accepts -> operator rejects with reason & atomic stock restore", async () => {
    const prodRes = await request(app)
      .post("/api/operator/products")
      .set("Cookie", cookieOp)
      .send({
        name: `E2E Reject Bottle ${Date.now()}`,
        priceMinor: 30000,
        stockQuantity: 12,
        isActive: true,
      });
    expect(prodRes.status).toBe(201);
    const productId = prodRes.body.product.id as number;
    createdProductIds.push(productId);

    const placeRes = await request(app)
      .post("/api/orders")
      .set("Cookie", cookieCust)
      .send({ items: [{ productId, quantity: 4 }] });
    expect(placeRes.status).toBe(201);
    const orderId = placeRes.body.order.id as number;

    expect(
      (await request(app).patch(`/api/operator/orders/${orderId}/accept`).set("Cookie", cookieOp)).status
    ).toBe(200);

    const rejRes = await request(app)
      .post(`/api/operator/orders/${orderId}/reject`)
      .set("Cookie", cookieOp)
      .send({ reason: "Quality inspection hold" });
    expect(rejRes.status).toBe(200);
    expect(rejRes.body.order.status).toBe("REJECTED");
    expect(rejRes.body.order.rejectionReason).toBe("Quality inspection hold");

    const dbProd = await prisma.product.findUnique({ where: { id: productId } });
    expect(dbProd!.stockQuantity).toBe(12);

    const detailRes = await request(app)
      .get(`/api/orders/${orderId}`)
      .set("Cookie", cookieCust);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.order.statusHistory.map((h: any) => h.toStatus)).toEqual([
      "PLACED",
      "ACCEPTED",
      "REJECTED",
    ]);
    expect(detailRes.body.order.statusHistory[2].reason).toBe("Quality inspection hold");
  });
});
