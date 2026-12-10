import { describe, it, expect } from "vitest";
import {
  ORDER_STATUSES,
  canTransition,
  nextActions,
  type OrderStatus,
  type ActorRole,
  type PaymentStatus,
} from "../../src/domain/orderStateMachine.js";

describe("D2-05: Pure Order State Machine (BR-06, BR-12)", () => {
  it("[TEST-28] evaluates all 7x7 (from, to) transitions across CUSTOMER, OPERATOR, and paymentStatus", () => {
    const allowedOperatorPaid = new Set([
      "PLACED->ACCEPTED",
      "PLACED->REJECTED",
      "ACCEPTED->PREPARING",
      "ACCEPTED->REJECTED",
      "PREPARING->READY",
      "READY->COMPLETED",
    ]);
    const allowedOperatorUnpaid = new Set([
      "PLACED->ACCEPTED",
      "PLACED->REJECTED",
      "ACCEPTED->PREPARING",
      "ACCEPTED->REJECTED",
      "PREPARING->READY",
    ]);
    const allowedCustomerUnpaid = new Set(["PLACED->CANCELLED"]);

    for (const from of ORDER_STATUSES) {
      for (const to of ORDER_STATUSES) {
        const key = `${from}->${to}`;
        expect(canTransition(from, to, "OPERATOR", "PAID").allowed).toBe(
          allowedOperatorPaid.has(key)
        );
        expect(canTransition(from, to, "OPERATOR", "UNPAID").allowed).toBe(
          allowedOperatorUnpaid.has(key)
        );
        expect(canTransition(from, to, "OPERATOR", "FAILED").allowed).toBe(
          allowedOperatorUnpaid.has(key)
        );
        expect(canTransition(from, to, "CUSTOMER", "UNPAID").allowed).toBe(
          allowedCustomerUnpaid.has(key)
        );
        expect(canTransition(from, to, "CUSTOMER", "PAID").allowed).toBe(false);
      }
    }
  });

  it("[TEST-28] returns exact nextActions for OPERATOR and CUSTOMER", () => {
    expect(nextActions("PLACED", "OPERATOR", "UNPAID")).toEqual([
      "ACCEPTED",
      "REJECTED",
    ]);
    expect(nextActions("PLACED", "CUSTOMER", "UNPAID")).toEqual(["CANCELLED"]);
    expect(nextActions("READY", "OPERATOR", "UNPAID")).toEqual([]);
    expect(nextActions("READY", "OPERATOR", "PAID")).toEqual(["COMPLETED"]);
    expect(nextActions("COMPLETED", "OPERATOR", "PAID")).toEqual([]);
    expect(nextActions("CANCELLED", "CUSTOMER", "UNPAID")).toEqual([]);
  });
});
