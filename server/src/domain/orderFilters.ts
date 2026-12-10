import { ORDER_STATUSES, OrderStatus } from "./orderStateMachine.js";
import { parseIsoDateBoundary } from "./analytics.js";

export class FilterValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FilterValidationError";
  }
}

export interface ParsedOrderFilters {
  status?: OrderStatus;
  fromDate?: Date;
  toDate?: Date;
}

/** Validates optional order list query filters (`status`, `from`, `to`) uniformly across routes. */
export function parseOrderListFilters(query: {
  status?: unknown;
  from?: unknown;
  to?: unknown;
}): ParsedOrderFilters {
  let status: OrderStatus | undefined;
  let fromDate: Date | undefined;
  let toDate: Date | undefined;

  if (query.status !== undefined) {
    if (typeof query.status !== "string") {
      throw new FilterValidationError("Invalid status filter");
    }
    const normalized = query.status.trim().toUpperCase();
    if (normalized.length > 0) {
      if (!(ORDER_STATUSES as readonly string[]).includes(normalized)) {
        throw new FilterValidationError(`Invalid order status filter: ${normalized}`);
      }
      status = normalized as OrderStatus;
    }
  }

  if (query.from !== undefined) {
    if (typeof query.from !== "string") {
      throw new FilterValidationError("Invalid 'from' date; expected YYYY-MM-DD");
    }
    const rawFrom = query.from.trim();
    if (rawFrom.length > 0) {
      const parsed = parseIsoDateBoundary(rawFrom, false);
      if (!parsed) {
        throw new FilterValidationError("Invalid 'from' date; expected YYYY-MM-DD");
      }
      fromDate = parsed;
    }
  }

  if (query.to !== undefined) {
    if (typeof query.to !== "string") {
      throw new FilterValidationError("Invalid 'to' date; expected YYYY-MM-DD");
    }
    const rawTo = query.to.trim();
    if (rawTo.length > 0) {
      const parsed = parseIsoDateBoundary(rawTo, true);
      if (!parsed) {
        throw new FilterValidationError("Invalid 'to' date; expected YYYY-MM-DD");
      }
      toDate = parsed;
    }
  }

  if (fromDate && toDate && fromDate > toDate) {
    throw new FilterValidationError("Invalid date range: 'from' must be on or before 'to'");
  }

  return { status, fromDate, toDate };
}
