import { Router, Request, Response } from "express";
import { getPrisma } from "../prisma.js";
// No auth import needed — catalog is public per F-02 contract

export const productsRouter = Router();

const prisma = getPrisma();

/**
 * GET /api/products?q=
 * F-02 / AC-05 & F-11 / AC-44 — Return active products, optionally filtered case-insensitively by `?q=`.
 * Access: public.
 */
productsRouter.get("/", async (req: Request, res: Response) => {
  try {
    let q = "";
    if (req.query.q !== undefined) {
      if (typeof req.query.q !== "string") {
        return res.status(400).json({ error: "Invalid search query 'q'" });
      }
      q = req.query.q.trim();
      if (q.length > 100) {
        return res.status(400).json({ error: "Search query 'q' must be 100 characters or less" });
      }
    }

    const where: any = { isActive: true };
    if (q.length > 0) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        description: true,
        priceMinor: true,
        stockQuantity: true,
        isActive: true
      }
    });

    res.status(200).json(products);
  } catch (err) {
    console.error("[GET /api/products] Database error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});
