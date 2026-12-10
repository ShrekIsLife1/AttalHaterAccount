import { Router, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { getPrisma } from "../prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { parsePositiveIntId } from "../domain/parseId.js";
import { validateProductInput } from "../domain/productValidation.js";

export const operatorProductsRouter = Router();
const prisma = getPrisma();

const PRODUCT_SELECT = {
  id: true,
  name: true,
  description: true,
  priceMinor: true,
  stockQuantity: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  updatedByOperatorId: true,
} as const;

operatorProductsRouter.use(requireAuth, requireRole("OPERATOR"));

function isUniqueConstraintError(err: unknown): boolean {
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    return true;
  }
  const message = err instanceof Error ? err.message : "";
  return message.includes("products_lower_name_key");
}

async function hasDuplicateName(name: string, excludeId?: number): Promise<boolean> {
  const existing = await prisma.product.findFirst({
    where: {
      name: { equals: name, mode: "insensitive" },
      ...(excludeId !== undefined ? { NOT: { id: excludeId } } : {}),
    },
    select: { id: true },
  });
  return existing !== null;
}

/**
 * GET /api/operator/products
 * F-06 — List all active and inactive products ordered by name ASC.
 */
operatorProductsRouter.get("/", async (_req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { name: "asc" },
      select: PRODUCT_SELECT,
    });
    return res.status(200).json({ products });
  } catch (err) {
    console.error("[GET /api/operator/products] Database error:", err);
    return res.status(500).json({ error: "Failed to retrieve products" });
  }
});

/**
 * POST /api/operator/products
 * F-06 / AC-19, AC-20 — Create a new catalog product with validation & uniqueness guard.
 */
operatorProductsRouter.post("/", async (req: Request, res: Response) => {
  const result = validateProductInput(req.body, "create");
  if (!result.valid) {
    return res.status(400).json({ error: result.error, fields: result.fields });
  }

  try {
    const { name, description, priceMinor, stockQuantity, isActive } = result.data;
    if (await hasDuplicateName(name!)) {
      return res.status(409).json({ error: "Product name already exists" });
    }

    const product = await prisma.product.create({
      data: {
        name: name!,
        description: description ?? null,
        priceMinor: priceMinor!,
        stockQuantity: stockQuantity!,
        isActive: isActive ?? true,
        updatedByOperatorId: req.user!.id,
      },
      select: PRODUCT_SELECT,
    });

    return res.status(201).json({ product });
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      return res.status(409).json({ error: "Product name already exists" });
    }
    console.error("[POST /api/operator/products] Database error:", err);
    return res.status(500).json({ error: "Failed to create product" });
  }
});

/**
 * PATCH /api/operator/products/:id
 * F-06 / AC-20, AC-21, AC-22 — Update product fields, stock, or active flag.
 */
operatorProductsRouter.patch("/:id", async (req: Request, res: Response) => {
  const id = parsePositiveIntId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "Invalid product ID" });
  }

  const result = validateProductInput(req.body, "update");
  if (!result.valid) {
    return res.status(400).json({ error: result.error, fields: result.fields });
  }

  try {
    const existing = await prisma.product.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      return res.status(404).json({ error: "Product not found" });
    }

    if (result.data.name !== undefined && (await hasDuplicateName(result.data.name, id))) {
      return res.status(409).json({ error: "Product name already exists" });
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...result.data,
        updatedByOperatorId: req.user!.id,
      },
      select: PRODUCT_SELECT,
    });

    return res.status(200).json({ product });
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      return res.status(409).json({ error: "Product name already exists" });
    }
    console.error("[PATCH /api/operator/products/:id] Database error:", err);
    return res.status(500).json({ error: "Failed to update product" });
  }
});
