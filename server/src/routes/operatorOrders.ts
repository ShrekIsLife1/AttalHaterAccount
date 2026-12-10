import { Router, Request, Response } from "express";
import { getPrisma } from "../prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { parsePositiveIntId } from "../domain/parseId.js";
import { canTransition, OrderStatus, PaymentStatus } from "../domain/orderStateMachine.js";
import { parseOrderListFilters, FilterValidationError } from "../domain/orderFilters.js";

export const operatorOrdersRouter = Router();
const prisma = getPrisma();

// All operator order routes require authenticated session with OPERATOR role
operatorOrdersRouter.use(requireAuth, requireRole("OPERATOR"));

const ORDER_INCLUDE = {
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
  statusHistory: {
    orderBy: [{ createdAt: "asc" as const }, { id: "asc" as const }],
  },
};

const ACTIVE_QUEUE_STATUSES: OrderStatus[] = [
  "PLACED",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "COMPLETED",
];

/**
 * GET /api/operator/orders
 * Returns incoming PLACED orders by default (Sprint 1 TEST-17), or all active fulfillment
 * statuses (PLACED, ACCEPTED, PREPARING, READY, COMPLETED) when `?scope=active` is provided (F-08).
 * Sorted chronologically (createdAt ASC).
 */
operatorOrdersRouter.get("/", async (req: Request, res: Response) => {
  try {
    const includeActive = req.query.scope === "active" || req.query.includeActive === "true";
    const { status, fromDate, toDate } = parseOrderListFilters(req.query);

    let emailFilter: string | undefined;
    if (req.query.email !== undefined) {
      if (typeof req.query.email !== "string") {
        return res.status(400).json({ error: "Invalid email filter" });
      }
      const trimmedEmail = req.query.email.trim();
      if (trimmedEmail.length > 0) {
        emailFilter = trimmedEmail;
      }
    }

    const where: any = {};
    if (status) {
      where.status = status;
    } else if (includeActive) {
      where.status = { in: ACTIVE_QUEUE_STATUSES };
    } else if (!emailFilter && !fromDate && !toDate) {
      // Preserve Sprint 1 TEST-17 contract for bare GET /api/operator/orders
      where.status = "PLACED";
    }

    if (emailFilter) {
      where.customer = { email: { contains: emailFilter, mode: "insensitive" } };
    }

    if (fromDate || toDate) {
      where.createdAt = {};
      if (fromDate) where.createdAt.gte = fromDate;
      if (toDate) where.createdAt.lte = toDate;
    }

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: "asc" },
      include: ORDER_INCLUDE,
    });

    return res.status(200).json(orders);
  } catch (err: any) {
    if (err instanceof FilterValidationError) {
      return res.status(400).json({ error: err.message });
    }
    console.error("[GET /api/operator/orders] Database error:", err);
    return res.status(500).json({ error: "Failed to retrieve incoming orders" });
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
        include: ORDER_INCLUDE,
      });
    });

    if (!updated) {
      return res.status(409).json({
        error: "Order cannot be accepted because its status changed concurrently.",
      });
    }

    return res.status(200).json({ order: updated });
  } catch (err: any) {
    console.error("[PATCH /api/operator/orders/:id/accept] Database error:", err);
    return res.status(500).json({ error: "Failed to accept order" });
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
        include: ORDER_INCLUDE,
      });
    });

    if (!updated) {
      return res.status(409).json({ error: "Order status changed concurrently and cannot be rejected" });
    }

    return res.status(200).json({ order: updated });
  } catch (err: any) {
    console.error("[POST /api/operator/orders/:id/reject] Database error:", err);
    return res.status(500).json({ error: "Failed to reject order" });
  }
});

async function handleFulfillmentTransition(
  req: Request,
  res: Response,
  expectedFrom: OrderStatus,
  targetStatus: OrderStatus,
  requirePaid = false
) {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: "Invalid order ID" });
    }

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const check = canTransition(
      order.status as OrderStatus,
      targetStatus,
      "OPERATOR",
      order.paymentStatus as PaymentStatus
    );
    if (!check.allowed) {
      return res.status(409).json({
        error: check.reason || `Cannot transition order from ${order.status} to ${targetStatus}`,
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const whereClause: { id: number; status: OrderStatus; paymentStatus?: PaymentStatus } = {
        id,
        status: expectedFrom,
      };
      if (requirePaid) {
        whereClause.paymentStatus = "PAID";
      }

      const result = await tx.order.updateMany({
        where: whereClause,
        data: { status: targetStatus },
      });
      if (result.count === 0) {
        return null;
      }

      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          fromStatus: expectedFrom,
          toStatus: targetStatus,
          changedByUserId: req.user!.id,
        },
      });

      return tx.order.findUnique({
        where: { id },
        include: ORDER_INCLUDE,
      });
    });

    if (!updated) {
      return res.status(409).json({
        error: `Order status changed concurrently and cannot transition to ${targetStatus}`,
      });
    }

    return res.status(200).json({ order: updated });
  } catch (err: any) {
    console.error(`[POST /api/operator/orders/:id -> ${targetStatus}] Database error:`, err);
    return res.status(500).json({ error: `Failed to transition order to ${targetStatus}` });
  }
}

/**
 * POST /api/operator/orders/:id/prepare
 * Transitions order ACCEPTED -> PREPARING (F-08 / AC-30, AC-31).
 */
operatorOrdersRouter.post("/:id/prepare", (req: Request, res: Response) =>
  handleFulfillmentTransition(req, res, "ACCEPTED", "PREPARING")
);

/**
 * POST /api/operator/orders/:id/ready
 * Transitions order PREPARING -> READY (F-08 / AC-30, AC-31).
 */
operatorOrdersRouter.post("/:id/ready", (req: Request, res: Response) =>
  handleFulfillmentTransition(req, res, "PREPARING", "READY")
);

/**
 * POST /api/operator/orders/:id/complete
 * Transitions order READY -> COMPLETED iff paymentStatus === 'PAID' (F-08 / AC-30, AC-31, AC-32).
 */
operatorOrdersRouter.post("/:id/complete", (req: Request, res: Response) =>
  handleFulfillmentTransition(req, res, "READY", "COMPLETED", true)
);
