import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { getPrisma } from "../../src/prisma.js";
import { runSeed } from "../../prisma/seed.js";

const prisma = getPrisma();

describe("D2-13: F-10 Operator Analytics API (AC-39..AC-42 / TEST-52..TEST-55)", () => {
  const demoPassword = process.env.SEED_PASSWORD || "UniMerch2026!Demo";
  let cookieCust: string;
  let cookieOp: string;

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
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("[TEST-55][AC-42] rejects unauthenticated (401) and CUSTOMER (403) on GET /api/operator/analytics", async () => {
    expect((await request(app).get("/api/operator/analytics")).status).toBe(401);
    expect((await request(app).get("/api/operator/analytics").set("Cookie", cookieCust)).status).toBe(403);
  });

  it("[TEST-54][AC-41] validates ?from=&to= dates (400 on malformed or from > to) and returns zeroed summary on empty window", async () => {
    expect((await request(app).get("/api/operator/analytics?from=not-a-date").set("Cookie", cookieOp)).status).toBe(400);
    expect((await request(app).get("/api/operator/analytics?from=2026-12-20&to=2026-12-01").set("Cookie", cookieOp)).status).toBe(400);

    const emptyRes = await request(app)
      .get("/api/operator/analytics?from=2099-01-01&to=2099-01-31")
      .set("Cookie", cookieOp);
    expect(emptyRes.status).toBe(200);
    expect(emptyRes.body.summary.totalOrders).toBe(0);
    expect(emptyRes.body.summary.netRevenueMinor).toBe(0);
    expect(emptyRes.body.summary.topProducts).toEqual([]);
    expect(emptyRes.body.summary.dailySummary).toEqual([]);
  });

  it("[TEST-52][TEST-53][AC-39][AC-40] returns full breakdown, revenue, topProducts, and dailySummary for OPERATOR", async () => {
    const res = await request(app).get("/api/operator/analytics").set("Cookie", cookieOp);
    expect(res.status).toBe(200);
    const { summary } = res.body;
    expect(typeof summary.totalOrders).toBe("number");
    expect(typeof summary.netRevenueMinor).toBe("number");
    expect(typeof summary.grossActiveRevenueMinor).toBe("number");
    expect(summary.statusBreakdown).toHaveProperty("PLACED");
    expect(summary.statusBreakdown).toHaveProperty("COMPLETED");
    expect(summary.paymentBreakdown).toHaveProperty("PAID");
    expect(Array.isArray(summary.topProducts)).toBe(true);
    expect(Array.isArray(summary.dailySummary)).toBe(true);
  });
});
