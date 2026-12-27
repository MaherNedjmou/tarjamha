import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { AppProvider, useApp } from "@/context/AppContext";
import { initialOrders } from "@/data/orders";
import { initialTranslators } from "@/data/translators";

describe("translation order workflow", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("runs quote, deposit, delivery, two note-based revisions, approval, and final payment", async () => {
    const { result } = renderHook(() => useApp(), { wrapper: AppProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    let orderId = "";
    act(() => {
      result.current.login("client");
      orderId = result.current.createOrder({
        translatorId: "t1",
        title: "Workflow test document",
        documents: [{ name: "source.pdf", size: "1 KB", type: "application/pdf" }],
        sourceLanguage: "French",
        targetLanguage: "English",
        domain: "Legal",
        instructions: "",
        deadline: "2027-01-10",
      });
      result.current.login("translator");
    });

    act(() => {
      expect(result.current.updateOrder(orderId, { status: "Accepted" }).ok).toBe(true);
    });
    act(() => {
      expect(result.current.updateOrder(orderId, { status: "Awaiting Payment", price: 5001, paymentStatus: "Pending" }).ok).toBe(true);
    });

    act(() => {
      result.current.login("client");
    });
    act(() => {
      expect(result.current.processPayment(orderId, "CIB", true)).toBe(true);
    });
    expect(result.current.orders.find((item) => item.id === orderId)).toMatchObject({
      status: "In Progress",
      paymentStatus: "Partially Paid",
      paidAmount: 2501,
    });

    for (let appeal = 1; appeal <= 2; appeal += 1) {
      act(() => {
        result.current.login("translator");
      });
      act(() => {
        expect(result.current.submitDelivery(orderId, [{ name: `translation-${appeal}.pdf`, size: "1 KB", type: "application/pdf" }]).ok).toBe(true);
      });
      act(() => {
        result.current.login("client");
      });
      act(() => {
        expect(result.current.requestRevision(orderId, {
          documents: [`translation-${appeal}.pdf`],
          reason: "Other",
          comments: `Please change section ${appeal}.`,
        }).ok).toBe(true);
      });
    }

    act(() => {
      expect(result.current.requestRevision(orderId, {
        documents: ["translation-2.pdf"],
        reason: "Other",
        comments: "One more change.",
      }).ok).toBe(false);
    });
    act(() => {
      result.current.login("translator");
    });
    act(() => {
      expect(result.current.submitDelivery(orderId, [{ name: "final-translation.pdf", size: "1 KB", type: "application/pdf" }]).ok).toBe(true);
    });
    act(() => {
      result.current.login("client");
    });
    act(() => {
      expect(result.current.updateOrder(orderId, { status: "Awaiting Final Payment" }).ok).toBe(true);
    });
    expect(result.current.orders.find((item) => item.id === orderId)?.paidAmount).toBe(2501);
    act(() => {
      expect(result.current.processPayment(orderId, "Edahabia", true)).toBe(true);
    });

    expect(result.current.orders.find((item) => item.id === orderId)).toMatchObject({
      status: "Completed",
      paymentStatus: "Paid",
      paidAmount: 5001,
      appealsUsed: 2,
    });
    expect(result.current.transactions.filter((transaction) => transaction.orderId === orderId).map((transaction) => transaction.amount)).toEqual([2500, 2501]);
  });

  it("rejects payment by a different client and leaves the order unchanged", async () => {
    localStorage.setItem("translora-prototype-v1", JSON.stringify({
      user: { id: "c1", name: "Amine Benali", email: "client@tarjamha.dz", role: "client" },
      translators: initialTranslators,
      orders: initialOrders.map((order) => order.id === "TR-2407"
        ? { ...order, status: "Awaiting Payment", price: 1000, paymentStatus: "Pending" }
        : order),
    }));
    const { result } = renderHook(() => useApp(), { wrapper: AppProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    act(() => {
      expect(result.current.processPayment("TR-2407", "CIB", true)).toBe(false);
    });
    expect(result.current.orders.find((order) => order.id === "TR-2407")?.status).toBe("Awaiting Payment");
  });

  it("records a failed deposit without starting translation or reducing the amount due", async () => {
    const { result } = renderHook(() => useApp(), { wrapper: AppProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    act(() => {
      result.current.login("client");
    });
    act(() => {
      expect(result.current.processPayment("TR-2402", "CIB", false)).toBe(false);
    });
    expect(result.current.orders.find((order) => order.id === "TR-2402")).toMatchObject({
      status: "Awaiting Payment",
      paymentStatus: "Pending",
      paidAmount: 0,
    });
    expect(result.current.transactions[0]).toMatchObject({ orderId: "TR-2402", amount: 2400, status: "Failed" });
  });

  it("keeps final payment required after Admin approves a disputed order", async () => {
    const { result } = renderHook(() => useApp(), { wrapper: AppProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    act(() => {
      result.current.login("admin");
    });
    act(() => {
      expect(result.current.resolveDispute("TR-2412", "release").ok).toBe(true);
    });
    expect(result.current.orders.find((order) => order.id === "TR-2412")?.status).toBe("Awaiting Final Payment");
  });
});
