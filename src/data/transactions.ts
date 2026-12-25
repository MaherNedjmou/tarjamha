import type { PayoutRequest, Transaction } from "@/types";
import { initialOrders } from "./orders";

const paymentMethods = ["CIB", "Edahabia", "Bank Transfer"] as const;

export const initialTransactions: Transaction[] = [
  ...initialOrders
    .filter((order) => order.paymentStatus === "Paid")
    .map((order, index) => ({
      id: `PAY-${3101 + index}`,
      orderId: order.id,
      clientId: order.clientId,
      translatorId: order.translatorId,
      amount: order.price,
      method: order.paymentMethod ?? paymentMethods[index % paymentMethods.length] ?? "CIB",
      status: "Completed" as const,
      date: order.createdAt,
      type: "Payment" as const,
    })),
  { id: "PAY-3115", orderId: "TR-2398", clientId: "c2", translatorId: "t5", amount: 2500, method: "CIB", status: "Failed", date: "2026-12-11", type: "Payment" },
  { id: "REF-301", orderId: "TR-2389", clientId: "c6", translatorId: "t8", amount: 3200, method: "Bank Transfer", status: "Refunded", date: "2026-11-28", type: "Refund" },
];

export const initialPayouts: PayoutRequest[] = [
  { id: "WD-101", translatorId: "t1", amount: 18000, date: "2026-12-21", status: "Pending", method: "Bank Transfer" },
  { id: "WD-102", translatorId: "t3", amount: 12500, date: "2026-12-20", status: "Pending", method: "CCP" },
  { id: "WD-103", translatorId: "t2", amount: 9000, date: "2026-12-12", status: "Approved", method: "Bank Transfer" },
  { id: "WD-104", translatorId: "t10", amount: 4000, date: "2026-12-10", status: "Rejected", method: "CCP" },
];
