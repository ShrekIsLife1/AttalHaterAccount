import { Router, Request, Response } from "express";
import { getPrisma } from "../prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { parsePositiveIntId } from "../domain/parseId.js";
import { canTransition, OrderStatus, PaymentStatus } from "../domain/orderStateMachine.js";

export const operatorOrdersRouter = Router();
const prisma = getPrisma();

// All operator order routes require authenticated session with OPERATOR role
operatorOrdersRouter.use(requireAuth, requireRole("OPERATOR"));

/**
 * GET /api/operator/orders
 * Returns incoming orders awaiting review (status = PLACED), sorted chronologically (createdAt ASC).
 * AC-14 / FR-09 / TEST-17
 */
operatorOrdersRouter.get("/", async (_req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      where: { status: "PLACED" },
      orderBy: { createdAt: "asc" },
      include: {
        customer: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    return res.status(200).json(orders);
  } catch (err: any) {
    return res.status(500).json({ error: "Failed to retrieve incoming orders: " + (err?.message || "Internal error") });
  }
});

/**
 * PATCH /api/operator/orders/:id/accept
 * Transitions order status from PLACED to ACCEPTED, recording acceptedAt and acceptedByOperatorId.
 * Rejects with 409 Conflict if order is already ACCEPTED or in any non-PLACED state.
 * AC-15, AC-16 / BR-04 / FR-10 / TEST-19, TEST-20
 */
operatorOrdersRouter.patch("/:id/accept", async (req: Request, res: Response) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: "Invalid order ID" });
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        customer: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // State machine guard: only PLACED orders can be transitioned to ACCEPTED
    if (order.status !== "PLACED") {
      return res.status(409).json({
        error: `Order cannot be accepted from current status (${order.status}). Order is already accepted or finalized.`,
      });
    }

    // Atomic conditional update of status, timestamp, operator identity, and history
    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.order.updateMany({
        where: { id, status: "PLACED" },
        data: {
          status: "ACCEPTED",
          acceptedAt: new Date(),
          acceptedByOperatorId: req.user!.id,
        },
      });
      if (result.count === 0) {
        return null;
      }

      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          fromStatus: "PLACED",
          toStatus: "ACCEPTED",
          changedByUserId: req.user!.id,
        },
      });

      return tx.order.findUnique({
        where: { id },
        include: {
          customer: { select: { id: true, email: true, name: true } },
          items: { include: { product: true } },
        },
      });
    });

    if (!updated) {
      return res.status(409).json({
        error: "Order cannot be accepted because its status changed concurrently.",
      });
    }

    return res.status(200).json({ order: updated });
  } catch (err: any) {
    return res.status(500).json({ error: "Failed to accept order: " + (err?.message || "Internal error") });
  }
});

/**
 * POST /api/operator/orders/:id/reject
 * Operator rejects a PLACED or ACCEPTED order with a required reason (1..200 chars), restoring stock atomically.
 * F-07 / AC-25, AC-27, AC-28
 */
operatorOrdersRouter.post("/:id/reject", async (req: Request, res: Response) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: "Invalid order ID" });
    }

    const rawReason = req.body?.reason;
    const reason = typeof rawReason === "string" ? rawReason.trim() : "";
    if (reason.length < 1 || reason.length > 200) {
      return res.status(400).json({ error: "Rejection reason must be between 1 and 200 characters" });
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const check = canTransition(
      order.status as OrderStatus,
      "REJECTED",
      "OPERATOR",
      order.paymentStatus as PaymentStatus
    );
    if (!check.allowed) {
      return res.status(409).json({ error: check.reason || `Order cannot be rejected from status ${order.status}` });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.order.updateMany({
        where: { id, status: order.status },
        data: {
          status: "REJECTED",
          rejectionReason: reason,
          rejectedAt: new Date(),
          rejectedByOperatorId: req.user!.id,
        },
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
          fromStatus: order.status,
          toStatus: "REJECTED",
          changedByUserId: req.user!.id,
          reason,
        },
      });

      return tx.order.findUnique({
        where: { id },
        include: {
          customer: { select: { id: true, email: true, name: true } },
          items: { include: { product: true } },
        },
      });
    });

    if (!updated) {
      return res.status(409).json({ error: "Order status changed concurrently and cannot be rejected" });
    }

    return res.status(200).json({ order: updated });
  } catch (err: any) {
    return res.status(500).json({ error: "Failed to reject order: " + (err?.message || "Internal error") });
  }
});
