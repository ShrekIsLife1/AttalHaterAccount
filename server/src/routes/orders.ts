import { Router, Request, Response } from "express";
import crypto from "node:crypto";
import { getPrisma } from "../prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { calculateOrderPricing, OrderValidationError, OrderItemInput } from "../domain/pricing.js";
import { parsePositiveIntId } from "../domain/parseId.js";
import { canTransition, OrderStatus, PaymentStatus } from "../domain/orderStateMachine.js";
import { parseOrderListFilters, FilterValidationError } from "../domain/orderFilters.js";

export const ordersRouter = Router();
const prisma = getPrisma();

/**
 * POST /api/orders
 * Customer places an order. Server re-evaluates prices, enforces business rules,
 * atomically reserves stock and persists the order.
 */
ordersRouter.post(
  "/",
  requireAuth,
  requireRole("CUSTOMER"),
  async (req: Request, res: Response) => {
    try {
      const { items } = req.body;

      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: "Order must contain at least one item" });
      }

      for (const item of items) {
        if (!item || typeof item.productId !== "number" || parsePositiveIntId(String(item.productId)) === null) {
          return res.status(400).json({ error: "Invalid product ID" });
        }
      }

      // Execute in atomic database transaction
      const result = await prisma.$transaction(async (tx) => {
        // Collect requested product IDs
        const productIds = items
          .filter((i) => i && typeof i.productId === "number")
          .map((i) => i.productId);

        const dbProducts = await tx.product.findMany({
          where: { id: { in: productIds } },
        });

        const productsMap = new Map<number, {
          id: number;
          name: string;
          priceMinor: number;
          stockQuantity: number;
          isActive: boolean;
        }>();

        for (const p of dbProducts) {
          productsMap.set(p.id, {
            id: p.id,
            name: p.name,
            priceMinor: p.priceMinor,
            stockQuantity: p.stockQuantity,
            isActive: p.isActive,
          });
        }

        // Validate domain rules and compute authoritative pricing
        const calculated = calculateOrderPricing(items as OrderItemInput[], productsMap);

        // Atomically decrement stock
        for (const line of calculated.lines) {
          await tx.product.update({
            where: { id: line.productId },
            data: {
              stockQuantity: {
                decrement: line.quantity,
              },
            },
          });
        }

        // Persist order with immutable price snapshots
        const order = await tx.order.create({
          data: {
            customerId: req.user!.id,
            status: "PLACED",
            totalMinor: calculated.totalMinor,
            items: {
              create: calculated.lines.map((l) => ({
                productId: l.productId,
                quantity: l.quantity,
                unitPriceAtOrder: l.unitPriceAtOrder,
              })),
            },
          },
          include: {
            items: {
              include: {
                product: true,
              },
            },
          },
        });

        // Record initial PLACED history entry (F-08 statusHistory timeline)
        await tx.orderStatusHistory.create({
          data: {
            orderId: order.id,
            fromStatus: null,
            toStatus: "PLACED",
            changedByUserId: req.user!.id,
          },
        });

        return order;
      });

      return res.status(201).json({ order: result });
    } catch (err: any) {
      if (err instanceof OrderValidationError) {
        return res.status(400).json({ error: err.message });
      }
      console.error("[POST /api/orders] Database error:", err);
      return res.status(500).json({ error: "Failed to place order" });
    }
  }
);

/**
 * GET /api/orders
 * Retrieve list of orders for the authenticated customer, sorted newest first.
 * F-04 / AC-11 / TEST-13
 */
ordersRouter.get(
  "/",
  requireAuth,
  requireRole("CUSTOMER"),
  async (req: Request, res: Response) => {
    try {
      const { status, fromDate, toDate } = parseOrderListFilters(req.query);
      const where: any = { customerId: req.user!.id };
      if (status) where.status = status;
      if (fromDate || toDate) {
        where.createdAt = {};
        if (fromDate) where.createdAt.gte = fromDate;
        if (toDate) where.createdAt.lte = toDate;
      }

      const orders = await prisma.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      return res.status(200).json({ orders });
    } catch (err: any) {
      if (err instanceof FilterValidationError) {
        return res.status(400).json({ error: err.message });
      }
      console.error("[GET /api/orders] Database error:", err);
      return res.status(500).json({ error: "Failed to retrieve orders" });
    }
  }
);

/**
 * GET /api/orders/:id
 * Retrieve order details by ID with line items.
 * F-04 / AC-12 / TEST-15: Returns 404 for non-existent and cross-customer orders.
 */
ordersRouter.get("/:id", requireAuth, async (req: Request, res: Response) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: "Invalid order ID" });
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        statusHistory: {
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        },
      },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // RBAC & Ownership Isolation (AC-12 / NFR-01):
    // CUSTOMER can only view their own order; if different customer, return 404 to avoid leaking existence.
    // OPERATOR can view any order.
    if (req.user!.role === "CUSTOMER" && order.customerId !== req.user!.id) {
      return res.status(404).json({ error: "Order not found" });
    }

    return res.status(200).json({ order });
  } catch (err: any) {
    console.error("[GET /api/orders/:id] Database error:", err);
    return res.status(500).json({ error: "Failed to retrieve order" });
  }
});

/**
 * POST /api/orders/:id/cancel
 * Customer cancels their own PLACED order, restoring stock atomically.
 * F-07 / AC-26, AC-27, AC-28
 */
ordersRouter.post("/:id/cancel", requireAuth, requireRole("CUSTOMER"), async (req: Request, res: Response) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: "Invalid order ID" });
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order || order.customerId !== req.user!.id) {
      return res.status(404).json({ error: "Order not found" });
    }

    const check = canTransition(
      order.status as OrderStatus,
      "CANCELLED",
      "CUSTOMER",
      order.paymentStatus as PaymentStatus
    );
    if (!check.allowed) {
      return res.status(409).json({ error: check.reason || "Order cannot be cancelled in its current state" });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.order.updateMany({
        where: { id, status: "PLACED", paymentStatus: { not: "PAID" } },
        data: { status: "CANCELLED", cancelledAt: new Date() },
      });
      if (result.count === 0) {
        return null;
      }

      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stockQuantity: { increment: item.quantity } },
        });
      }

      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          fromStatus: "PLACED",
          toStatus: "CANCELLED",
          changedByUserId: req.user!.id,
        },
      });

      return tx.order.findUnique({
        where: { id },
        include: {
          items: { include: { product: true } },
          statusHistory: { orderBy: [{ createdAt: "asc" }, { id: "asc" }] },
        },
      });
    });

    if (!updated) {
      return res.status(409).json({ error: "Order state changed concurrently and cannot be cancelled" });
    }

    return res.status(200).json({ order: updated });
  } catch (err: any) {
    console.error("[POST /api/orders/:id/cancel] Database error:", err);
    return res.status(500).json({ error: "Failed to cancel order" });
  }
});

/**
 * POST /api/orders/:id/pay
 * Customer triggers simulated counter payment (SUCCESS | FAIL) on an eligible order.
 * F-09 / AC-34..AC-37
 */
ordersRouter.post("/:id/pay", requireAuth, requireRole("CUSTOMER"), async (req: Request, res: Response) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: "Invalid order ID" });
    }

    const outcome = req.body?.outcome;
    if (outcome !== "SUCCESS" && outcome !== "FAIL") {
      return res.status(400).json({ error: "Invalid payment outcome; expected SUCCESS or FAIL" });
    }

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order || order.customerId !== req.user!.id) {
      return res.status(404).json({ error: "Order not found" });
    }

    const eligibleStatuses = ["ACCEPTED", "PREPARING", "READY"];
    const eligiblePayments = ["UNPAID", "FAILED"];
    if (!eligibleStatuses.includes(order.status) || !eligiblePayments.includes(order.paymentStatus)) {
      return res.status(409).json({
        error: `Order is not eligible for payment (status=${order.status}, paymentStatus=${order.paymentStatus})`,
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const data =
        outcome === "SUCCESS"
          ? {
              paymentStatus: "PAID",
              paidAt: new Date(),
              paymentReference: `SIM-${id}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
            }
          : {
              paymentStatus: "FAILED",
            };

      const result = await tx.order.updateMany({
        where: {
          id,
          status: { in: eligibleStatuses },
          paymentStatus: { in: eligiblePayments },
        },
        data,
      });

      if (result.count === 0) {
        return null;
      }

      return tx.order.findUnique({
        where: { id },
        include: {
          items: { include: { product: true } },
          statusHistory: { orderBy: [{ createdAt: "asc" }, { id: "asc" }] },
        },
      });
    });

    if (!updated) {
      return res.status(409).json({ error: "Order payment state changed concurrently" });
    }

    return res.status(200).json({ order: updated });
  } catch (err: any) {
    console.error("[POST /api/orders/:id/pay] Database error:", err);
    return res.status(500).json({ error: "Failed to process simulated payment" });
  }
});
