import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { getPrisma } from "../../src/prisma.js";
import { runSeed } from "../../prisma/seed.js";
import { ENDPOINT_MATRIX, EndpointSpec } from "./endpoint-matrix.js";

const prisma = getPrisma();

describe("FD-05: Table-Driven Authorization Matrix (All Sprint 1-3 Endpoints)", () => {
  const demoPassword =
    process.env.SEED_PASSWORD || process.env.DEMO_USER_PASSWORD || "password123";

  let cookieCust1: string;
  let cookieCust2: string;
  let cookieOp: string;
  let ids: { ownOrderId: number; otherOrderId: number; productId: number };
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

    const prod = await prisma.product.findFirst({ where: { isActive: true, stockQuantity: { gte: 5 } } });
    expect(prod).toBeTruthy();

    const o1 = await request(app)
      .post("/api/orders")
      .set("Cookie", cookieCust1)
      .send({ items: [{ productId: prod!.id, quantity: 1 }] });
    expect(o1.status).toBe(201);
    createdOrderIds.push(o1.body.order.id);

    const o2 = await request(app)
      .post("/api/orders")
      .set("Cookie", cookieCust2)
      .send({ items: [{ productId: prod!.id, quantity: 1 }] });
    expect(o2.status).toBe(201);
    createdOrderIds.push(o2.body.order.id);

    ids = { ownOrderId: o1.body.order.id, otherOrderId: o2.body.order.id, productId: prod!.id };
  });

  afterAll(async () => {
    if (createdOrderIds.length > 0) {
      await prisma.orderStatusHistory.deleteMany({ where: { orderId: { in: createdOrderIds } } });
      await prisma.orderItem.deleteMany({ where: { orderId: { in: createdOrderIds } } });
      await prisma.order.deleteMany({ where: { id: { in: createdOrderIds } } });
    }
    await prisma.$disconnect();
  });

  const protectedEndpoints = ENDPOINT_MATRIX.filter((e) => !e.allowedRoles.includes("PUBLIC"));

  it.each(protectedEndpoints)(
    "rejects unauthenticated requests with 401 on $method $path",
    async (spec: EndpointSpec) => {
      const target = spec.samplePath(ids);
      const req = request(app)[spec.method](target);
      const res = spec.body ? await req.send(spec.body) : await req;
      expect(res.status).toBe(401);
    }
  );

  const roleRestricted = protectedEndpoints.filter(
    (e) => !e.allowedRoles.includes("CUSTOMER") || !e.allowedRoles.includes("OPERATOR")
  );

  it.each(roleRestricted)(
    "rejects disallowed role with 403 on $method $path",
    async (spec: EndpointSpec) => {
      const target = spec.samplePath(ids);
      const forbiddenCookie = spec.allowedRoles.includes("CUSTOMER") ? cookieOp : cookieCust1;
      const req = request(app)[spec.method](target).set("Cookie", forbiddenCookie);
      const res = spec.body ? await req.send(spec.body) : await req;
      expect(res.status).toBe(403);
    }
  );

  const ownedEndpoints = protectedEndpoints.filter((e) => Boolean(e.otherCustomerPath));

  it.each(ownedEndpoints)(
    "hides cross-customer record with 404 and no data on $method $path",
    async (spec: EndpointSpec) => {
      const target = spec.otherCustomerPath!(ids);
      const req = request(app)[spec.method](target).set("Cookie", cookieCust1);
      const res = spec.body ? await req.send(spec.body) : await req;
      expect(res.status).toBe(404);
      expect(res.body.order).toBeUndefined();
    }
  );

  it("rejects logged-out session cookie with 401 on protected endpoint", async () => {
    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({ email: "customer1@example.com", password: demoPassword });
    const tempCookie = (Array.isArray(loginRes.headers["set-cookie"])
      ? loginRes.headers["set-cookie"][0]
      : loginRes.headers["set-cookie"]
    ).split(";")[0];

    const logoutRes = await request(app).post("/api/auth/logout").set("Cookie", tempCookie);
    expect(logoutRes.status).toBe(200);
    const cleared = logoutRes.headers["set-cookie"]?.[0] || "";
    expect(cleared).toMatch(/Max-Age=0|Expires=Thu, 01 Jan 1970/i);

    const afterRes = await request(app).get("/api/orders");
    expect(afterRes.status).toBe(401);
  });
});
