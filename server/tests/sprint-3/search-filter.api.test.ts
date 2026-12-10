import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { getPrisma } from "../../src/prisma.js";
import { runSeed } from "../../prisma/seed.js";

const prisma = getPrisma();

describe("D2-14: F-11 Catalog Search & Order Filtering API (AC-44, AC-45 / TEST-57, TEST-58)", () => {
  const demoPassword =
    process.env.SEED_PASSWORD || process.env.DEMO_USER_PASSWORD || "password123";

  let cookieCust1: string;
  let cookieCust2: string;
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

    cookieCust1 = await login("customer1@example.com");
    cookieCust2 = await login("customer2@example.com");
    cookieOp = await login("operator1@example.com");

    const stamp = Date.now();
    const pActive = await request(app)
      .post("/api/operator/products")
      .set("Cookie", cookieOp)
      .send({
        name: `UniSearch Hoodie ${stamp}`,
        description: "Warm fleece campus wear",
        priceMinor: 55000,
        stockQuantity: 25,
        isActive: true,
      });
    expect(pActive.status).toBe(201);
    createdProductIds.push(pActive.body.product.id);

    const pDescMatch = await request(app)
      .post("/api/operator/products")
      .set("Cookie", cookieOp)
      .send({
        name: `UniSearch Bottle ${stamp}`,
        description: "Insulated hoodie-lover bottle",
        priceMinor: 25000,
        stockQuantity: 20,
        isActive: true,
      });
    expect(pDescMatch.status).toBe(201);
    createdProductIds.push(pDescMatch.body.product.id);

    const pInactive = await request(app)
      .post("/api/operator/products")
      .set("Cookie", cookieOp)
      .send({
        name: `Archived Hoodie ${stamp}`,
        description: "Should never appear in public catalog",
        priceMinor: 30000,
        stockQuantity: 10,
        isActive: false,
      });
    expect(pInactive.status).toBe(201);
    createdProductIds.push(pInactive.body.product.id);

    // Order for customer1 moved to READY
    const o1 = await request(app)
      .post("/api/orders")
      .set("Cookie", cookieCust1)
      .send({ items: [{ productId: createdProductIds[0], quantity: 1 }] });
    expect(o1.status).toBe(201);
    const id1 = o1.body.order.id;
    createdOrderIds.push(id1);
    await request(app).patch(`/api/operator/orders/${id1}/accept`).set("Cookie", cookieOp);
    await request(app).post(`/api/operator/orders/${id1}/prepare`).set("Cookie", cookieOp);
    await request(app).post(`/api/operator/orders/${id1}/ready`).set("Cookie", cookieOp);

    // Order for customer2 kept in PLACED
    const o2 = await request(app)
      .post("/api/orders")
      .set("Cookie", cookieCust2)
      .send({ items: [{ productId: createdProductIds[0], quantity: 1 }] });
    expect(o2.status).toBe(201);
    createdOrderIds.push(o2.body.order.id);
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

  it("[TEST-57][AC-44] filters active products case-insensitively by ?q= and validates length", async () => {
    const allRes = await request(app).get("/api/products");
    expect(allRes.status).toBe(200);
    expect(Array.isArray(allRes.body)).toBe(true);

    const searchRes = await request(app).get("/api/products?q=HoOdIe");
    expect(searchRes.status).toBe(200);
    const ids = searchRes.body.map((p: any) => p.id);
    expect(ids).toContain(createdProductIds[0]);
    expect(ids).toContain(createdProductIds[1]);
    expect(ids).not.toContain(createdProductIds[2]); // inactive excluded

    const blankRes = await request(app).get("/api/products?q=%20%20");
    expect(blankRes.status).toBe(200);
    expect(blankRes.body.length).toBe(allRes.body.length);

    const tooLongRes = await request(app).get(`/api/products?q=${"x".repeat(101)}`);
    expect(tooLongRes.status).toBe(400);
    expect(typeof tooLongRes.body.error).toBe("string");
  });

  it("[TEST-58][AC-45] filters operator and customer orders safely and rejects invalid filters", async () => {
    // Bare /api/operator/orders preserves PLACED-only behavior (Sprint 1 TEST-17)
    const bareOpRes = await request(app).get("/api/operator/orders").set("Cookie", cookieOp);
    expect(bareOpRes.status).toBe(200);
    expect(bareOpRes.body.every((o: any) => o.status === "PLACED")).toBe(true);

    // Combined status + email filter
    const readyRes = await request(app)
      .get("/api/operator/orders?status=READY&email=customer1")
      .set("Cookie", cookieOp);
    expect(readyRes.status).toBe(200);
    expect(readyRes.body.some((o: any) => o.id === createdOrderIds[0])).toBe(true);
    expect(
      readyRes.body.every(
        (o: any) =>
          o.status === "READY" &&
          String(o.customer?.email || "").toLowerCase().includes("customer1")
      )
    ).toBe(true);

    // Invalid status or inverted dates -> 400
    const badStatusRes = await request(app)
      .get("/api/operator/orders?status=BOGUS")
      .set("Cookie", cookieOp);
    expect(badStatusRes.status).toBe(400);

    const badDateRes = await request(app)
      .get("/api/operator/orders?from=2026-12-20&to=2026-12-01")
      .set("Cookie", cookieOp);
    expect(badDateRes.status).toBe(400);

    // Customer personal order filter scoped strictly to caller (BR-05)
    const custFilterRes = await request(app)
      .get("/api/orders?status=READY&email=customer2@example.com")
      .set("Cookie", cookieCust1);
    expect(custFilterRes.status).toBe(200);
    expect(custFilterRes.body.orders.some((o: any) => o.id === createdOrderIds[0])).toBe(true);
    expect(custFilterRes.body.orders.every((o: any) => o.status === "READY")).toBe(true);
    expect(custFilterRes.body.orders.some((o: any) => o.id === createdOrderIds[1])).toBe(false);

    const custBadStatus = await request(app)
      .get("/api/orders?status=UNKNOWN")
      .set("Cookie", cookieCust1);
    expect(custBadStatus.status).toBe(400);
  });
});
