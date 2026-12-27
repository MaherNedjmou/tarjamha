import type { Order, Role, Translator } from "@/types";

export const MAX_REVISION_APPEALS = 2;

export function canTranslatorViewClient(status: Order["status"]): boolean {
  return !["Pending", "Rejected", "Cancelled"].includes(status);
}

export function hasVerifiedOfficialCertification(translator: Pick<Translator, "type" | "verification">): boolean {
  return translator.type === "Official Certified Translator" && translator.verification === "Verified";
}

export function validateOrderUpdate({
  role,
  userId,
  order,
  updates,
}: {
  role: Role | undefined;
  userId: string | undefined;
  order: Order | undefined;
  updates: Partial<Order>;
}): { ok: true } | { ok: false; message: string } {
  if (!role || !userId || !order) return { ok: false, message: "Order or account is unavailable." };
  if (role === "client" && order.clientId !== userId) return { ok: false, message: "You can only update your own orders." };
  if (role === "translator" && order.translatorId !== userId) return { ok: false, message: "You can only update orders assigned to you." };
  if (role === "admin") {
    if (updates.status === "Completed" && (order.paymentStatus !== "Paid" || order.paidAmount < order.price)) {
      return { ok: false, message: "The order cannot be completed before the full balance is paid." };
    }
    return { ok: true };
  }

  const nextStatus = updates.status;
  if (nextStatus) {
    const allowed = role === "translator"
      ? (order.status === "Pending" && ["Accepted", "Rejected"].includes(nextStatus))
        || (order.status === "Accepted" && nextStatus === "Awaiting Payment")
        || ((order.status === "In Progress" || order.status === "Revision Requested") && nextStatus === "Submitted")
      : (order.status === "Pending" && nextStatus === "Cancelled")
        || (order.status === "Awaiting Payment" && nextStatus === "Cancelled")
        || ((order.status === "Submitted" || order.status === "Under Review") && (
          ["Under Review", "Awaiting Final Payment", "Revision Requested", "Disputed"].includes(nextStatus) ||
          (nextStatus === "Completed" && order.paymentStatus === "Paid" && order.paidAmount >= order.price)
        ));
    if (!allowed) return { ok: false, message: `The ${order.status} to ${nextStatus} transition is not allowed for ${role}s.` };
  }

  if (updates.price !== undefined && (role !== "translator" || order.status !== "Accepted" || nextStatus !== "Awaiting Payment" || !Number.isSafeInteger(updates.price) || updates.price <= 0)) {
    return { ok: false, message: "Only the assigned translator can submit a positive quotation for an accepted request." };
  }
  if (nextStatus === "Awaiting Payment" && (role !== "translator" || order.status !== "Accepted" || updates.price === undefined)) {
    return { ok: false, message: "Only the assigned translator can send a quotation after accepting a request." };
  }
  if (updates.translatedDocuments !== undefined && (
    role !== "translator" ||
    !["In Progress", "Revision Requested"].includes(order.status) ||
    nextStatus !== "Submitted" ||
    updates.translatedDocuments.length === 0
  )) {
    return { ok: false, message: "Only the assigned translator can submit translated documents while working on the order." };
  }
  if (nextStatus === "In Progress") {
    return { ok: false, message: "Translation work can start only after the deposit is paid." };
  }
  if (nextStatus === "Awaiting Final Payment" && (
    role !== "client" ||
    order.paidAmount <= 0 ||
    order.paymentStatus !== "Partially Paid" ||
    order.translatedDocuments.length === 0
  )) {
    return { ok: false, message: "Approve the delivered translation only after the deposit has been paid." };
  }
  if (nextStatus === "Revision Requested" && (
    role !== "client" ||
    !canRequestRevision(order) ||
    updates.appealsUsed !== order.appealsUsed + 1 ||
    (updates.revisions?.length ?? 0) !== order.revisions.length + 1
  )) {
    return { ok: false, message: "Revision requests must use an available appeal and include a revision note." };
  }
  if (nextStatus === "Disputed" && (
    role !== "client" ||
    order.appealsUsed < MAX_REVISION_APPEALS ||
    !updates.disputeReason?.trim()
  )) {
    return { ok: false, message: "An Admin dispute is available only after both revision requests have been used." };
  }
  if (nextStatus === "Completed" && (role !== "client" || order.paymentStatus !== "Paid" || order.paidAmount < order.price)) {
    return { ok: false, message: "The order is completed after the remaining balance is paid." };
  }
  return { ok: true };
}

export function getDepositAmount(total: number): number {
  return Math.ceil(Math.max(0, total) / 2);
}

export function getPaymentDue(order: Pick<Order, "status" | "price" | "paidAmount">): number {
  if (order.status === "Awaiting Payment") return getDepositAmount(order.price);
  if (order.status === "Awaiting Final Payment") return Math.max(0, order.price - order.paidAmount);
  return 0;
}

export function canRequestRevision(order: Pick<Order, "appealsUsed" | "status">): boolean {
  return (
    order.appealsUsed < MAX_REVISION_APPEALS &&
    (order.status === "Submitted" || order.status === "Under Review")
  );
}

export function splitOrderAmount(amount: number, commissionRate: number) {
  const safeAmount = Math.max(0, amount);
  const commission = Math.round(safeAmount * (commissionRate / 100));
  return { commission, translatorNet: safeAmount - commission };
}

export function formatDZD(amount: number): string {
  return `${new Intl.NumberFormat("fr-DZ").format(amount)} DA`;
}

export function isActiveOrder(order: Pick<Order, "status">): boolean {
  return ["Accepted", "Awaiting Payment", "In Progress", "Submitted", "Under Review", "Revision Requested", "Awaiting Final Payment"].includes(order.status);
}

export function downloadMockDocument(name: string, orderId: string) {
  const content = `Tarjamha prototype document\n\nOrder: ${orderId}\nFile: ${name}\n\nThis is a simulated translated document download.`;
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name.replace(/\.[^.]+$/, "") + ".txt";
  anchor.click();
  URL.revokeObjectURL(url);
}
