import type { Order, Role } from "@/types";

export const MAX_REVISION_APPEALS = 2;
export const MAX_TRANSLATION_PROGRESS = 95;

export function canTranslatorViewClient(status: Order["status"]): boolean {
  return !["Pending", "Rejected", "Cancelled"].includes(status);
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
  if (role === "admin") return { ok: true };

  const nextStatus = updates.status;
  if (nextStatus) {
    const allowed = role === "translator"
      ? (order.status === "Pending" && ["Accepted", "Rejected"].includes(nextStatus))
        || (order.status === "Accepted" && nextStatus === "Awaiting Payment")
        || (order.status === "Paid" && nextStatus === "In Progress")
        || ((order.status === "In Progress" || order.status === "Revision Requested") && nextStatus === "Submitted")
      : (order.status === "Pending" && nextStatus === "Cancelled")
        || ((order.status === "Submitted" || order.status === "Under Review") && ["Under Review", "Completed", "Revision Requested", "Disputed"].includes(nextStatus));
    if (!allowed) return { ok: false, message: `The ${order.status} to ${nextStatus} transition is not allowed for ${role}s.` };
  }

  if (updates.progress !== undefined) {
    const validProgressTransition = role === "translator"
      ? (order.status === "Paid" && nextStatus === "In Progress" && updates.progress === 10)
        || ((order.status === "In Progress" || order.status === "Revision Requested")
          && nextStatus === "Submitted"
          && updates.progress === 100
          && (updates.translatedDocuments?.length ?? 0) > 0)
      : (order.status === "Submitted" || order.status === "Under Review")
        && nextStatus === "Completed"
        && updates.progress === 100;
    if (!validProgressTransition) return { ok: false, message: "Progress can only change as part of a valid order-stage transition." };
  }
  return { ok: true };
}

export function validateTranslatorProgressUpdate({
  role,
  userId,
  order,
  progress,
}: {
  role: string | undefined;
  userId: string | undefined;
  order: Pick<Order, "translatorId" | "status" | "progress"> | undefined;
  progress: number;
}): { ok: true } | { ok: false; message: string } {
  if (role !== "translator" || !userId) return { ok: false, message: "Only the assigned translator can update translation progress." };
  if (!order || order.translatorId !== userId) return { ok: false, message: "You can only update orders assigned to you." };
  if (order.status !== "In Progress") return { ok: false, message: "Progress can only be updated while the translation is in progress." };
  if (!Number.isInteger(progress) || progress < order.progress || progress > MAX_TRANSLATION_PROGRESS) {
    return { ok: false, message: `Choose a whole-number progress from ${order.progress}% to ${MAX_TRANSLATION_PROGRESS}%.` };
  }
  if (progress === order.progress) return { ok: false, message: "Choose a progress higher than the current value." };
  return { ok: true };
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
  return ["Accepted", "Awaiting Payment", "Paid", "In Progress", "Submitted", "Under Review", "Revision Requested"].includes(order.status);
}

export function getOrderProgress(status: Order["status"], current: number): number {
  if (status === "Completed") return 100;
  if (status === "Submitted" || status === "Under Review") return 100;
  return Math.min(100, Math.max(0, current));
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
