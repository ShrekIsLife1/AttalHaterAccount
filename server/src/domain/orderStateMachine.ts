export const ORDER_STATUSES = [
  "PLACED",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type ActorRole = "CUSTOMER" | "OPERATOR";
export type PaymentStatus = "UNPAID" | "PAID" | "FAILED";

export interface TransitionRule {
  actor: ActorRole;
  requiresPaid?: boolean;
  disallowWhenPaid?: boolean;
}

export const TRANSITION_MATRIX: Record<
  OrderStatus,
  Partial<Record<OrderStatus, TransitionRule>>
> = {
  PLACED: {
    ACCEPTED: { actor: "OPERATOR" },
    REJECTED: { actor: "OPERATOR" },
    CANCELLED: { actor: "CUSTOMER", disallowWhenPaid: true },
  },
  ACCEPTED: {
    PREPARING: { actor: "OPERATOR" },
    REJECTED: { actor: "OPERATOR" },
  },
  PREPARING: {
    READY: { actor: "OPERATOR" },
  },
  READY: {
    COMPLETED: { actor: "OPERATOR", requiresPaid: true },
  },
  COMPLETED: {},
  REJECTED: {},
  CANCELLED: {},
};

export interface TransitionResult {
  allowed: boolean;
  reason?: string;
}

/** Evaluates whether `actor` may transition an order from `from` to `to` given `paymentStatus`. */
export function canTransition(
  from: OrderStatus,
  to: OrderStatus,
  actor: ActorRole,
  paymentStatus: PaymentStatus = "UNPAID"
): TransitionResult {
  const rule = TRANSITION_MATRIX[from]?.[to];
  if (!rule) {
    return { allowed: false, reason: `Invalid transition ${from} -> ${to}` };
  }
  if (rule.actor !== actor) {
    return { allowed: false, reason: `Actor ${actor} cannot perform ${from} -> ${to}` };
  }
  if (rule.requiresPaid && paymentStatus !== "PAID") {
    return { allowed: false, reason: "Order must be PAID before completion" };
  }
  if (rule.disallowWhenPaid && paymentStatus === "PAID") {
    return { allowed: false, reason: "Paid orders cannot be cancelled" };
  }
  return { allowed: true };
}

/** Returns all valid target statuses for `actor` from `status` given `paymentStatus`. */
export function nextActions(
  status: OrderStatus,
  actor: ActorRole,
  paymentStatus: PaymentStatus = "UNPAID"
): OrderStatus[] {
  return ORDER_STATUSES.filter(
    (to) => canTransition(status, to, actor, paymentStatus).allowed
  );
}
