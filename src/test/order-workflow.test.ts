import { describe, expect, it } from "vitest";
import { getDepositAmount, getPaymentDue, validateOrderUpdate } from "@/lib/order-utils";
import { initialOrders } from "@/data/orders";

describe("order payment stages", () => {
  it("splits odd totals so deposit and balance exactly equal the quote", () => {
    expect(getDepositAmount(5001)).toBe(2501);
    expect(getPaymentDue({ status: "Awaiting Payment", price: 5001, paidAmount: 0 })).toBe(2501);
    expect(getPaymentDue({ status: "Awaiting Final Payment", price: 5001, paidAmount: 2501 })).toBe(2500);
  });

  it("prevents clients from completing before final payment or bypassing delivery approval", () => {
    const order = initialOrders.find((item) => item.id === "TR-2403")!;
    expect(validateOrderUpdate({
      role: "client",
      userId: order.clientId,
      order,
      updates: { status: "Completed" },
    })).toMatchObject({ ok: false });
    expect(validateOrderUpdate({
      role: "client",
      userId: order.clientId,
      order: { ...order, translatedDocuments: [] },
      updates: { status: "Awaiting Final Payment" },
    })).toMatchObject({ ok: false });
    expect(validateOrderUpdate({
      role: "admin",
      userId: "admin-1",
      order,
      updates: { status: "Completed" },
    })).toMatchObject({ ok: false });
  });

  it("requires revision requests to remain within the two-appeal limit", () => {
    const order = initialOrders.find((item) => item.id === "TR-2403")!;
    expect(validateOrderUpdate({
      role: "client",
      userId: order.clientId,
      order: { ...order, appealsUsed: 2 },
      updates: { status: "Revision Requested", appealsUsed: 3, revisions: [...order.revisions, {
        id: "rev-3", documents: ["degree.pdf"], reason: "Other", comments: "Please update this.", date: "today", status: "Open",
      }] },
    })).toMatchObject({ ok: false });
  });
});
