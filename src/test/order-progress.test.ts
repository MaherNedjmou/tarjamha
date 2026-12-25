import { describe, expect, it } from "vitest";
import { MAX_TRANSLATION_PROGRESS, validateOrderUpdate, validateTranslatorProgressUpdate } from "@/lib/order-utils";
import { initialOrders } from "@/data/orders";

const assignedOrder = {
  translatorId: "t1",
  status: "In Progress" as const,
  progress: 65,
};

describe("translator order progress validation", () => {
  it("allows the assigned translator to advance an active order", () => {
    expect(validateTranslatorProgressUpdate({
      role: "translator",
      userId: "t1",
      order: assignedOrder,
      progress: 70,
    })).toEqual({ ok: true });
  });

  describe("order status transition validation", () => {
    const inProgressOrder = initialOrders.find((order) => order.id === "TR-2401");

    it("allows the assigned translator to start a paid order but rejects skipped transitions", () => {
      expect(validateOrderUpdate({
        role: "translator",
        userId: "t1",
        order: { ...inProgressOrder!, status: "Paid" },
        updates: { status: "In Progress", progress: 10 },
      })).toMatchObject({ ok: true });

      expect(validateOrderUpdate({
        role: "translator",
        userId: "t1",
        order: { ...inProgressOrder!, status: "Paid" },
        updates: { status: "Submitted", progress: 100 },
      })).toMatchObject({ ok: false });
    });

    it("rejects client and other-translator attempts to change an order", () => {
      const assigned = initialOrders.find((order) => order.id === "TR-2401");
      for (const [role, userId] of [["client", "c2"], ["translator", "t2"]]) {
        expect(validateOrderUpdate({
          role: role as "client" | "translator",
          userId,
          order: assigned,
          updates: { progress: 75 },
        })).toMatchObject({ ok: false });
      }
    });
  });

  it("rejects updates from clients, admins, and other translators", () => {
    for (const [role, userId] of [["client", "c1"], ["admin", "admin-1"], ["translator", "t2"]]) {
      expect(validateTranslatorProgressUpdate({ role, userId, order: assignedOrder, progress: 70 })).toMatchObject({ ok: false });
    }
  });

  it("rejects progress updates outside the In Progress stage", () => {
    expect(validateTranslatorProgressUpdate({
      role: "translator",
      userId: "t1",
      order: { ...assignedOrder, status: "Submitted" },
      progress: 70,
    })).toMatchObject({ ok: false });
  });

  it("rejects decreasing, unchanged, fractional, and over-limit progress", () => {
    for (const progress of [60, 65, 65.5, MAX_TRANSLATION_PROGRESS + 5]) {
      expect(validateTranslatorProgressUpdate({
        role: "translator",
        userId: "t1",
        order: assignedOrder,
        progress,
      })).toMatchObject({ ok: false });
    }
  });
});
