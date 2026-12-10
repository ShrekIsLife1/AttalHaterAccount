import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { getPrisma } from "../../src/prisma.js";
import { runSeed } from "../../prisma/seed.js";

const prisma = getPrisma();

describe("D2-14: F-12 Latency SLA & Uniform Error Hardening (AC-47 / TEST-60 / NFR-05, NFR-07)", () => {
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

    // Create 10 active products so we can benchmark a 10-line order placement
    for (let i = 1; i <= 10; i++) {
      const pRes = await request(app)
        .post("/api/operator/products")
        .set("Cookie", cookieOp)
        .send({
          name: `SLA Bench Item ${i} ${Date.now()}`,
          priceMinor: 10000 + i * 100,
          stockQuantity: 20,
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

  it("[TEST-60][AC-47] responds under 1000ms across catalog, 10-line order, fulfillment & analytics", async () => {
    const timed = async (fn: () => Promise<request.Response>) => {
      const start = performance.now();
      const res = await fn();
      const elapsedMs = performance.now() - start;
      return { res, elapsedMs };
    };

    const cat = await timed(() => request(app).get("/api/products?q=SLA"));
    expect(cat.res.status).toBe(200);
    expect(cat.elapsedMs).toBeLessThan(1000);

    const place = await timed(() =>
      request(app)
        .post("/api/orders")
        .set("Cookie", cookieCust)
        .send({
          items: createdProductIds.map((productId) => ({ productId, quantity: 1 })),
        })
    );
    expect(place.res.status).toBe(201);
    expect(place.elapsedMs).toBeLessThan(1000);
    const orderId = place.res.body.order.id;
    createdOrderIds.push(orderId);

    const accept = await timed(() =>
      request(app).patch(`/api/operator/orders/${orderId}/accept`).set("Cookie", cookieOp)
    );
    expect(accept.res.status).toBe(200);
    expect(accept.elapsedMs).toBeLessThan(1000);

    const pay = await timed(() =>
      request(app)
        .post(`/api/orders/${orderId}/pay`)
        .set("Cookie", cookieCust)
        .send({ outcome: "SUCCESS" })
    );
    expect(pay.res.status).toBe(200);
    expect(pay.elapsedMs).toBeLessThan(1000);

    const prepare = await timed(() =>
      request(app).post(`/api/operator/orders/${orderId}/prepare`).set("Cookie", cookieOp)
    );
    expect(prepare.res.status).toBe(200);
    expect(prepare.elapsedMs).toBeLessThan(1000);

    const ready = await timed(() =>
      request(app).post(`/api/operator/orders/${orderId}/ready`).set("Cookie", cookieOp)
    );
    expect(ready.res.status).toBe(200);
    expect(ready.elapsedMs).toBeLessThan(1000);

    const complete = await timed(() =>
      request(app).post(`/api/operator/orders/${orderId}/complete`).set("Cookie", cookieOp)
    );
    expect(complete.res.status).toBe(200);
    expect(complete.elapsedMs).toBeLessThan(1000);

    const analytics = await timed(() =>
      request(app).get("/api/operator/analytics").set("Cookie", cookieOp)
    );
    expect(analytics.res.status).toBe(200);
    expect(analytics.elapsedMs).toBeLessThan(1000);
  });

  it("[TEST-60][NFR-07] returns uniform JSON { error } envelopes without stack or Prisma leaks", async () => {
    const cases = [
      request(app).get("/api/products?q=" + "z".repeat(101)),
      request(app).get("/api/operator/orders?status=INVALID").set("Cookie", cookieOp),
      request(app).get("/api/orders?status=INVALID").set("Cookie", cookieCust),
      request(app).get("/api/operator/analytics?from=bad").set("Cookie", cookieOp),
      request(app).get("/api/orders/99999999").set("Cookie", cookieCust),
      request(app).get("/api/operator/analytics"),
    ];

    const responses = await Promise.all(cases);
    for (const r of responses) {
      expect(r.status).toBeGreaterThanOrEqual(400);
      expect(typeof r.body.error).toBe("string");
      expect(r.body.stack).toBeUndefined();
      expect(JSON.stringify(r.body)).not.toMatch(/PrismaClient|prisma\.|\bat\s+\/.*:\d+/i);
    }
  });
});
