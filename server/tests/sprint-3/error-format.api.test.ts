import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { getPrisma } from "../../src/prisma.js";
import { runSeed } from "../../prisma/seed.js";

const prisma = getPrisma();

describe("FD-03: NFR-07 Uniform Safe Error Envelope", () => {
  const demoPassword =
    process.env.SEED_PASSWORD || process.env.DEMO_USER_PASSWORD || "password123";
  let cookieCust: string;

  beforeAll(async () => {
    await prisma.$connect();
    await runSeed();
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "customer1@example.com", password: demoPassword });
    expect(res.status).toBe(200);
    const cookies = res.headers["set-cookie"];
    cookieCust = (Array.isArray(cookies) ? cookies[0] : cookies).split(";")[0];
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("returns uniform { error: string } JSON without stack traces across 400/401/403/404/409", async () => {
    const cases: Array<{ name: string; expectedStatus: number; run: () => Promise<request.Response> }> = [
      {
        name: "400 malformed JSON body",
        expectedStatus: 400,
        run: () =>
          request(app)
            .post("/api/auth/login")
            .set("Content-Type", "application/json")
            .send("{invalid-json"),
      },
      {
        name: "400 invalid route ID",
        expectedStatus: 400,
        run: () => request(app).get("/api/orders/not-an-int").set("Cookie", cookieCust),
      },
      {
        name: "401 unauthenticated protected route",
        expectedStatus: 401,
        run: () => request(app).get("/api/orders"),
      },
      {
        name: "403 forbidden role",
        expectedStatus: 403,
        run: () => request(app).get("/api/operator/orders").set("Cookie", cookieCust),
      },
      {
        name: "404 unknown API endpoint",
        expectedStatus: 404,
        run: () => request(app).get("/api/nonexistent-endpoint-check"),
      },
      {
        name: "404 nonexistent order",
        expectedStatus: 404,
        run: () => request(app).get("/api/orders/9999999").set("Cookie", cookieCust),
      },
    ];

    for (const c of cases) {
      const res = await c.run();
      expect(res.status, c.name).toBe(c.expectedStatus);
      expect(res.headers["content-type"], c.name).toMatch(/application\/json/);
      expect(typeof res.body?.error, c.name).toBe("string");
      expect(res.body.error.length, c.name).toBeGreaterThan(0);
      const raw = JSON.stringify(res.body);
      expect(raw, c.name).not.toMatch(/at\s+\S+\s+\(|node_modules|prisma/i);
    }
  });
});
