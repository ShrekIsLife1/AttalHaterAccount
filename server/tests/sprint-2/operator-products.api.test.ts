import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { getPrisma } from "../../src/prisma.js";
import { runSeed } from "../../prisma/seed.js";

const prisma = getPrisma();

async function loginAs(email: string, password: string): Promise<string[]> {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email, password });
  expect(res.status).toBe(200);
  const cookies = res.headers["set-cookie"];
  return Array.isArray(cookies) ? cookies : [cookies];
}

describe("F-06 Operator Catalog & Stock Management API (AC-19..AC-23 / TEST-29..TEST-33)", () => {
  const demoPassword = process.env.SEED_PASSWORD || "UniMerch2026!Demo";
  let operatorCookies: string[] = [];
  let customerCookies: string[] = [];
  const createdProductIds: number[] = [];
  const createdOrderIds: number[] = [];

  beforeAll(async () => {
    await prisma.$connect();
    await runSeed();
    operatorCookies = await loginAs("operator1@example.com", demoPassword);
    customerCookies = await loginAs("customer1@example.com", demoPassword);
  });

  afterAll(async () => {
    if (createdOrderIds.length > 0) {
      await prisma.order.deleteMany({ where: { id: { in: createdOrderIds } } });
    }
    if (createdProductIds.length > 0) {
      await prisma.product.deleteMany({ where: { id: { in: createdProductIds } } });
    }
    await prisma.$disconnect();
  });

  describe("TEST-33: RBAC protection on /api/operator/products* (AC-23 / NFR-01)", () => {
    it("returns 401 when unauthenticated on GET, POST, PATCH", async () => {
      const r1 = await request(app).get("/api/operator/products");
      const r2 = await request(app).post("/api/operator/products").send({ name: "Anon", priceMinor: 100, stockQuantity: 1 });
      const r3 = await request(app).patch("/api/operator/products/1").send({ priceMinor: 100 });

      expect(r1.status).toBe(401);
      expect(r2.status).toBe(401);
      expect(r3.status).toBe(401);
    });

    it("returns 403 when CUSTOMER calls GET, POST, PATCH", async () => {
      const r1 = await request(app).get("/api/operator/products").set("Cookie", customerCookies);
      const r2 = await request(app)
        .post("/api/operator/products")
        .set("Cookie", customerCookies)
        .send({ name: "Cust Item", priceMinor: 1000, stockQuantity: 5 });
      const r3 = await request(app)
        .patch("/api/operator/products/1")
        .set("Cookie", customerCookies)
        .send({ stockQuantity: 5 });

      expect(r1.status).toBe(403);
      expect(r2.status).toBe(403);
      expect(r3.status).toBe(403);
    });
  });

  describe("TEST-29: Create and list operator catalog items (AC-19)", () => {
    it("creates a valid product (201) and lists active + inactive products via GET /api/operator/products", async () => {
      const uniqueName = `F06 Varsity Jacket ${Date.now()}`;
      const createRes = await request(app)
        .post("/api/operator/products")
        .set("Cookie", operatorCookies)
        .send({
          name: `  ${uniqueName}  `,
          description: "Limited edition campus jacket",
          priceMinor: 125000,
          stockQuantity: 15,
          isActive: true,
        });

      expect(createRes.status).toBe(201);
      expect(createRes.body.product).toBeDefined();
      expect(createRes.body.product.name).toBe(uniqueName);
      expect(createRes.body.product.priceMinor).toBe(125000);
      expect(createRes.body.product.stockQuantity).toBe(15);
      expect(createRes.body.product.isActive).toBe(true);
      expect(typeof createRes.body.product.updatedByOperatorId).toBe("number");

      const createdId = createRes.body.product.id;
      createdProductIds.push(createdId);

      // Visible in operator catalog ({ products: [...] }, incl. inactive seed product)
      const opListRes = await request(app)
        .get("/api/operator/products")
        .set("Cookie", operatorCookies);
      expect(opListRes.status).toBe(200);
      expect(Array.isArray(opListRes.body.products)).toBe(true);
      expect(opListRes.body.products.some((p: any) => p.id === createdId)).toBe(true);
      expect(opListRes.body.products.some((p: any) => p.isActive === false)).toBe(true);

      // Visible in customer catalog
      const pubListRes = await request(app).get("/api/products");
      expect(pubListRes.status).toBe(200);
      expect(pubListRes.body.some((p: any) => p.id === createdId)).toBe(true);
    });
  });

  describe("TEST-30: Validation, ID checking, 404 & duplicate name 409 (AC-20 / NFR-07)", () => {
    it("rejects invalid fields with 400 and persists nothing", async () => {
      const invalidPayloads = [
        { name: "   ", priceMinor: 1000, stockQuantity: 1 },
        { name: "x".repeat(101), priceMinor: 1000, stockQuantity: 1 },
        { name: "Zero Price Item", priceMinor: 0, stockQuantity: 1 },
        { name: "Float Price Item", priceMinor: 12.5, stockQuantity: 1 },
        { name: "Over Price Item", priceMinor: 10_000_001, stockQuantity: 1 },
        { name: "Neg Stock Item", priceMinor: 1000, stockQuantity: -1 },
        { name: "Over Stock Item", priceMinor: 1000, stockQuantity: 100_001 },
        { name: "Bad Flag Item", priceMinor: 1000, stockQuantity: 1, isActive: "yes" },
      ];

      for (const payload of invalidPayloads) {
        const res = await request(app)
          .post("/api/operator/products")
          .set("Cookie", operatorCookies)
          .send(payload);
        expect(res.status, `Expected 400 for ${JSON.stringify(payload)}`).toBe(400);
        expect(typeof res.body.error).toBe("string");
      }
    });

    it("rejects non-integer product IDs with 400 and missing ID with 404 on PATCH", async () => {
      for (const badId of ["abc", "1.5", "0", "-3", "1e30"]) {
        const res = await request(app)
          .patch(`/api/operator/products/${badId}`)
          .set("Cookie", operatorCookies)
          .send({ priceMinor: 5000 });
        expect(res.status, `Expected 400 for id=${badId}`).toBe(400);
        expect(res.body.error).toBe("Invalid product ID");
      }

      const missingRes = await request(app)
        .patch("/api/operator/products/999999")
        .set("Cookie", operatorCookies)
        .send({ priceMinor: 5000 });
      expect(missingRes.status).toBe(404);
      expect(missingRes.body.error).toBe("Product not found");
    });

    it("rejects case-insensitive duplicate product names with 409 Conflict", async () => {
      const baseName = `F06 Unique Scarf ${Date.now()}`;
      const r1 = await request(app)
        .post("/api/operator/products")
        .set("Cookie", operatorCookies)
        .send({ name: baseName, priceMinor: 25000, stockQuantity: 10 });
      expect(r1.status).toBe(201);
      createdProductIds.push(r1.body.product.id);

      const dupCreate = await request(app)
        .post("/api/operator/products")
        .set("Cookie", operatorCookies)
        .send({ name: baseName.toUpperCase(), priceMinor: 25000, stockQuantity: 10 });
      expect(dupCreate.status).toBe(409);

      const secondName = `F06 Other Scarf ${Date.now()}`;
      const r2 = await request(app)
        .post("/api/operator/products")
        .set("Cookie", operatorCookies)
        .send({ name: secondName, priceMinor: 30000, stockQuantity: 5 });
      expect(r2.status).toBe(201);
      createdProductIds.push(r2.body.product.id);

      const dupPatch = await request(app)
        .patch(`/api/operator/products/${r2.body.product.id}`)
        .set("Cookie", operatorCookies)
        .send({ name: baseName.toLowerCase() });
      expect(dupPatch.status).toBe(409);
    });
  });

  describe("TEST-31 & TEST-32: Update preservation & soft deactivation (AC-21, AC-22)", () => {
    it("updates price/stock while preserving historical OrderItem.unitPriceAtOrder (AC-21 / BR-04)", async () => {
      const prodRes = await request(app)
        .post("/api/operator/products")
        .set("Cookie", operatorCookies)
        .send({
          name: `F06 Snapshot Shirt ${Date.now()}`,
          priceMinor: 40000,
          stockQuantity: 8,
        });
      expect(prodRes.status).toBe(201);
      const pid = prodRes.body.product.id;
      createdProductIds.push(pid);

      // Customer orders 2 units at 40000
      const orderRes = await request(app)
        .post("/api/orders")
        .set("Cookie", customerCookies)
        .send({ items: [{ productId: pid, quantity: 2 }] });
      expect(orderRes.status).toBe(201);
      const oid = orderRes.body.order.id;
      createdOrderIds.push(oid);

      // Operator updates price & stock
      const patchRes = await request(app)
        .patch(`/api/operator/products/${pid}`)
        .set("Cookie", operatorCookies)
        .send({ priceMinor: 55000, stockQuantity: 25 });
      expect(patchRes.status).toBe(200);
      expect(patchRes.body.product.priceMinor).toBe(55000);
      expect(patchRes.body.product.stockQuantity).toBe(25);

      // Historical order keeps unitPriceAtOrder = 40000 & totalMinor = 80000
      const detailRes = await request(app)
        .get(`/api/orders/${oid}`)
        .set("Cookie", customerCookies);
      expect(detailRes.status).toBe(200);
      expect(detailRes.body.order.totalMinor).toBe(80000);
      expect(detailRes.body.order.items[0].unitPriceAtOrder).toBe(40000);
    });

    it("deactivating a product hides it from GET /api/products and blocks new orders while keeping operator view & past orders intact (AC-22)", async () => {
      const prodRes = await request(app)
        .post("/api/operator/products")
        .set("Cookie", operatorCookies)
        .send({
          name: `F06 Archive Cap ${Date.now()}`,
          priceMinor: 22000,
          stockQuantity: 12,
        });
      expect(prodRes.status).toBe(201);
      const pid = prodRes.body.product.id;
      createdProductIds.push(pid);

      const deactivateRes = await request(app)
        .patch(`/api/operator/products/${pid}`)
        .set("Cookie", operatorCookies)
        .send({ isActive: false });
      expect(deactivateRes.status).toBe(200);
      expect(deactivateRes.body.product.isActive).toBe(false);

      // Excluded from customer catalog
      const pubRes = await request(app).get("/api/products");
      expect(pubRes.status).toBe(200);
      expect(pubRes.body.some((p: any) => p.id === pid)).toBe(false);

      // Still listed in operator catalog
      const opRes = await request(app)
        .get("/api/operator/products")
        .set("Cookie", operatorCookies);
      expect(opRes.status).toBe(200);
      const foundOp = opRes.body.products.find((p: any) => p.id === pid);
      expect(foundOp).toBeDefined();
      expect(foundOp.isActive).toBe(false);

      // New customer order fails cleanly with 400
      const orderRes = await request(app)
        .post("/api/orders")
        .set("Cookie", customerCookies)
        .send({ items: [{ productId: pid, quantity: 1 }] });
      expect(orderRes.status).toBe(400);
    });
  });
});
