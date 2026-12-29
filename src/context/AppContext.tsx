import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { initialClients } from "@/data/clients";
import { initialConversations } from "@/data/conversations";
import { initialOrders } from "@/data/orders";
import { initialTransactions, initialPayouts } from "@/data/transactions";
import { initialTranslators } from "@/data/translators";
import { normalizeDomain } from "@/data/constants";
import { canRequestRevision, getPaymentDue, validateOrderUpdate } from "@/lib/order-utils";
import type {
  AppState,
  Client,
  Conversation,
  MockDocument,
  NewOrderInput,
  Order,
  PaymentMethod,
  PayoutRequest,
  Revision,
  Review,
  Role,
  Transaction,
  Translator,
  User,
  VerificationStatus,
} from "@/types";

const STORAGE_KEY = "translora-prototype-v1";

const freshState = (): AppState => ({
  user: null,
  translators: initialTranslators,
  clients: initialClients,
  orders: initialOrders,
  transactions: initialTransactions,
  payouts: initialPayouts,
  conversations: initialConversations,
  commissionRate: 10,
});

interface RevisionInput {
  documents: string[];
  reason: string;
  comments: string;
}

interface AppContextValue extends AppState {
  hydrated: boolean;
  login: (role: Role, name?: string, email?: string) => User;
  logout: () => void;
  createOrder: (input: NewOrderInput) => string;
  updateOrder: (id: string, updates: Partial<Order>, label?: string, detail?: string) => { ok: boolean; message: string };
  requestRevision: (orderId: string, input: RevisionInput) => { ok: boolean; message: string };
  submitDelivery: (orderId: string, documents: MockDocument[]) => { ok: boolean; message: string };
  openDispute: (orderId: string, reason: string) => { ok: boolean; message: string };
  resolveDispute: (orderId: string, resolution: "release" | "refund") => { ok: boolean; message: string };
  processPayment: (orderId: string, method: PaymentMethod, succeeds: boolean) => boolean;
  updateTranslator: (id: string, updates: Partial<Translator>) => void;
  updateClient: (id: string, updates: Partial<Client>) => void;
  submitVerification: (id: string, documents: MockDocument[]) => { ok: boolean; message: string };
  reviewVerification: (id: string, status: Extract<VerificationStatus, "Verified" | "Rejected">, note?: string) => { ok: boolean; message: string };
  submitReview: (orderId: string, rating: number, text: string) => { ok: boolean; message: string };
  sendMessage: (conversationId: string, text: string, attachment?: MockDocument) => void;
  markConversationRead: (conversationId: string) => void;
  requestPayout: (amount: number, method: PayoutRequest["method"]) => void;
  reviewPayout: (id: string, status: PayoutRequest["status"]) => void;
  setCommissionRate: (rate: number) => void;
  resetDemo: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function nowLabel() {
  return new Date().toISOString().slice(0, 16).replace("T", " ");
}

function userForRole(role: Role, name?: string, email?: string): User {
  if (role === "admin") return { id: "admin-1", name: name || "Tarjamha Admin", email: email || "admin@tarjamha.dz", role };
  if (role === "translator") return { id: "t1", name: name || "Sarah Bensalem", email: email || "translator@tarjamha.dz", role };
  return { id: "c1", name: name || "Amine Benali", email: email || "client@tarjamha.dz", role };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(freshState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AppState;
        if (Array.isArray(parsed.orders) && Array.isArray(parsed.translators)) {
          const sampleTranslationOrder = initialOrders.find((order) => order.id === "TR-2416");
          const restoredOrders = parsed.orders.map((savedOrder) => {
            const seededOrder = initialOrders.find((order) => order.id === savedOrder.id);
            const status = (savedOrder.status as string) === "Paid" ? "In Progress" : savedOrder.status;
            const activeWork = ["In Progress", "Submitted", "Under Review", "Revision Requested", "Awaiting Final Payment", "Disputed"].includes(status);
            const paymentStatus = savedOrder.paymentStatus === "Paid" && activeWork
              ? "Partially Paid"
              : savedOrder.paymentStatus ?? (status === "Awaiting Payment" ? "Pending" : "Not Required");
            const paidAmount = savedOrder.paidAmount ?? (paymentStatus === "Paid" ? savedOrder.price : paymentStatus === "Partially Paid" ? Math.ceil(savedOrder.price / 2) : 0);
            const { progress: _legacyProgress, ...savedOrderWithoutProgress } = savedOrder as Order & { progress?: number };
            const normalizedOrder = { ...savedOrderWithoutProgress, domain: normalizeDomain(savedOrder.domain), status, paymentStatus, paidAmount };
            if (!seededOrder) return normalizedOrder;
            return {
              ...normalizedOrder,
              documents: normalizedOrder.documents.map((document, index) => {
                const sourceUrl = seededOrder.documents[index]?.url;
                return sourceUrl ? { ...document, url: sourceUrl } : document;
              }),
            };
          });
          const orders =
            sampleTranslationOrder && !parsed.orders.some((order) => order.id === sampleTranslationOrder.id)
              ? [...restoredOrders, sampleTranslationOrder]
              : restoredOrders;
          const translators = parsed.translators.map((translator) => {
            const reviews = (translator.reviews ?? []).filter((review) =>
              review.orderId &&
              orders.some((order) =>
                order.id === review.orderId &&
                order.translatorId === translator.id &&
                order.status === "Completed" &&
                order.translatedDocuments.length > 0,
              ),
            );
            const mockRating = initialTranslators.find((item) => item.id === translator.id)?.rating ?? 0;
            return {
              ...translator,
              domains: (translator.domains ?? []).map(normalizeDomain),
              reviews,
              reviewCount: reviews.length,
              rating: reviews.length
                ? Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10) / 10
                : mockRating,
            };
          });
          setState({ ...freshState(), ...parsed, orders, translators });
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const value = useMemo<AppContextValue>(() => {
    const appendTimeline = (order: Order, label?: string, detail?: string) => {
      if (!label) return order.timeline;
      return [...order.timeline, { id: `event-${Date.now()}`, label, detail: detail || "Order updated.", date: nowLabel() }];
    };

    const updateOrder = (id: string, updates: Partial<Order>, label?: string, detail?: string) => {
      const validation = validateOrderUpdate({
        role: state.user?.role,
        userId: state.user?.id,
        order: state.orders.find((order) => order.id === id),
        updates,
      });
      if (!validation.ok) return validation;
      const role = state.user?.role;
      if (updates.paidAmount !== undefined || updates.paymentMethod !== undefined) {
        return { ok: false, message: "Payment totals and methods can only be changed by the checkout flow." };
      }
      if (updates.paymentStatus !== undefined && !(
        role === "translator" &&
        state.orders.find((order) => order.id === id)?.status === "Accepted" &&
        updates.status === "Awaiting Payment" &&
        updates.paymentStatus === "Pending"
      )) {
        return { ok: false, message: "Payment status can only be changed by the checkout flow." };
      }

      setState((current) => ({
        ...current,
        orders: current.orders.map((order) =>
          order.id === id
            ? { ...order, ...updates, timeline: appendTimeline({ ...order, ...updates }, label, detail) }
            : order,
        ),
      }));
      return { ok: true, message: "Order updated." };
    };

    return {
      ...state,
      hydrated,
      login: (role, name, email) => {
        const user = userForRole(role, name, email);
        setState((current) => ({ ...current, user }));
        return user;
      },
      logout: () => setState((current) => ({ ...current, user: null })),
      createOrder: (input) => {
        const numericIds = state.orders.map((order) => Number(order.id.replace(/\D/g, ""))).filter(Number.isFinite);
        const nextId = Math.max(2400, ...numericIds) + 1;
        const id = `TR-${nextId}`;
        const clientId = state.user?.role === "client" ? state.user.id : "c1";
        const order: Order = {
          ...input,
          id,
          clientId,
          createdAt: nowLabel().slice(0, 10),
          status: "Pending",
          price: 0,
          paymentStatus: "Not Required",
          paidAmount: 0,
          appealsUsed: 0,
          revisions: [],
          translatedDocuments: [],
          timeline: [{ id: `event-${Date.now()}`, label: "Request created", detail: `${input.documents.length} document(s) submitted for review.`, date: nowLabel() }],
        };
        const conversation: Conversation = { id: `conv-${Date.now()}`, orderId: id, clientId, translatorId: input.translatorId, messages: [] };
        setState((current) => ({ ...current, orders: [order, ...current.orders], conversations: [conversation, ...current.conversations] }));
        return id;
      },
      updateOrder,
      requestRevision: (orderId, input) => {
        const order = state.orders.find((item) => item.id === orderId);
        if (state.user?.role !== "client" || !order || order.clientId !== state.user.id) return { ok: false, message: "Only the order's client can request a revision." };
        if (!canRequestRevision(order)) return { ok: false, message: "This order has no revision appeals remaining or is not ready for review." };
        if (!input.documents.length || !input.reason || !input.comments.trim()) return { ok: false, message: "Select documents and a reason, and describe the required changes." };
        if (input.documents.some((name) => !order.translatedDocuments.some((document) => document.name === name))) return { ok: false, message: "Select only documents included in the current delivery." };
        const revision: Revision = { id: `rev-${Date.now()}`, ...input, date: nowLabel(), status: "Open" };
        const result = updateOrder(
          orderId,
          { status: "Revision Requested", appealsUsed: order.appealsUsed + 1, revisions: [...order.revisions, revision] },
          `Revision ${order.appealsUsed + 1} requested`,
          `${input.reason}: ${input.comments || "No additional comments."}`,
        );
        if (!result.ok) return result;
        return { ok: true, message: "Revision request sent to the translator." };
      },
      submitDelivery: (orderId, documents) => {
        const order = state.orders.find((item) => item.id === orderId);
        if (!order || !documents.length) return { ok: false, message: "Select at least one translated document." };
        return updateOrder(
          orderId,
          {
            status: "Submitted",
            translatedDocuments: documents,
            revisions: order.revisions.map((revision) => ({ ...revision, status: "Resolved" })),
          },
          order.status === "Revision Requested" ? "Corrected translation submitted" : "Translation submitted",
          `${documents.length} translated document(s) are ready for client review.`,
        );
      },
      openDispute: (orderId, reason) => {
        const order = state.orders.find((item) => item.id === orderId);
        if (state.user?.role !== "client" || !order || order.clientId !== state.user.id) return { ok: false, message: "Only the order's client can open a dispute." };
        if ((order.status !== "Submitted" && order.status !== "Under Review") || canRequestRevision(order)) return { ok: false, message: "Use any remaining revision appeals before opening a dispute." };
        if (reason.trim().length < 10) return { ok: false, message: "Explain the unresolved issue in at least 10 characters." };
        return updateOrder(orderId, { status: "Disputed", disputeReason: reason.trim() }, "Dispute opened", "Admin review requested. No automatic refund was issued.");
      },
      resolveDispute: (orderId, resolution) => {
        const order = state.orders.find((item) => item.id === orderId);
        if (state.user?.role !== "admin" || !order || order.status !== "Disputed") return { ok: false, message: "Only an Admin can resolve a disputed order." };
        setState((current) => {
          const currentOrder = current.orders.find((item) => item.id === orderId);
          if (current.user?.role !== "admin" || currentOrder?.status !== "Disputed") return current;
          const refund: Transaction | null = resolution === "refund" && order.paidAmount > 0 ? {
            id: `REF-${Date.now()}`,
            orderId,
            clientId: order.clientId,
            translatorId: order.translatorId,
            amount: order.paidAmount,
            method: order.paymentMethod ?? "Bank Transfer",
            status: "Refunded",
            date: nowLabel().slice(0, 10),
            type: "Refund",
          } : null;
          return {
            ...current,
            orders: current.orders.map((item) => item.id === orderId ? {
              ...item,
              status: resolution === "refund" ? "Cancelled" : item.paymentStatus === "Paid" ? "Completed" : "Awaiting Final Payment",
              paymentStatus: resolution === "refund" ? "Refunded" : item.paymentStatus,
              paidAmount: resolution === "refund" ? 0 : item.paidAmount,
              timeline: [...item.timeline, { id: `event-${Date.now()}`, label: resolution === "refund" ? "Refund approved" : "Translation approved by Admin", detail: resolution === "refund" ? "The paid amount was refunded after Admin review." : item.paymentStatus === "Paid" ? "The translation was approved by Admin." : "The translation was approved by Admin; the client must pay the remaining balance.", date: nowLabel() }],
            } : item),
            transactions: refund ? [refund, ...current.transactions] : current.transactions,
          };
        });
        return { ok: true, message: resolution === "refund" ? "Refund approved." : order.paymentStatus === "Paid" ? "Order completed." : "Translation approved; the final balance is due." };
      },
      processPayment: (orderId, method, succeeds) => {
        const order = state.orders.find((item) => item.id === orderId);
        if (
          state.user?.role !== "client" ||
          !order ||
          order.clientId !== state.user.id ||
          !["Awaiting Payment", "Awaiting Final Payment"].includes(order.status)
        ) return false;
        const amountDue = getPaymentDue(order);
        if (amountDue <= 0 || order.paidAmount + amountDue > order.price) return false;
        const transaction: Transaction = {
          id: `PAY-${Date.now()}`,
          orderId,
          clientId: order.clientId,
          translatorId: order.translatorId,
          amount: amountDue,
          method,
          status: succeeds ? "Completed" : "Failed",
          date: nowLabel().slice(0, 10),
          type: "Payment",
        };
        setState((current) => ({
          ...current,
          transactions: [transaction, ...current.transactions],
          orders: current.orders.map((item) => {
            if (item.id !== orderId || current.user?.role !== "client" || item.clientId !== current.user.id) return item;
            const currentDue = getPaymentDue(item);
            if (!["Awaiting Payment", "Awaiting Final Payment"].includes(item.status) || currentDue !== amountDue) return item;
            const paidAmount = succeeds ? item.paidAmount + amountDue : item.paidAmount;
            const fullyPaid = succeeds && paidAmount >= item.price;
            const finalPayment = fullyPaid && item.status === "Awaiting Final Payment";
            return {
              ...item,
              status: succeeds ? (finalPayment ? "Completed" : "In Progress") : item.status,
              paymentStatus: succeeds ? (fullyPaid ? "Paid" : "Partially Paid") : item.paymentStatus,
              paidAmount,
              paymentMethod: method,
              timeline: [...item.timeline, { id: `event-${Date.now()}`, label: succeeds ? (finalPayment ? "Final balance paid" : fullyPaid ? "Full quotation paid" : "Deposit paid") : "Payment failed", detail: succeeds ? `${amountDue.toLocaleString("fr-DZ")} DA paid by ${method}.` : `The simulated ${method} payment of ${amountDue.toLocaleString("fr-DZ")} DA was declined.`, date: nowLabel() }],
            };
          }),
        }));
        return succeeds;
      },
      updateTranslator: (id, updates) => setState((current) => ({ ...current, translators: current.translators.map((translator) => translator.id === id ? { ...translator, ...updates, name: `${updates.firstName ?? translator.firstName} ${updates.lastName ?? translator.lastName}` } : translator) })),
      updateClient: (id, updates) => setState((current) => ({ ...current, clients: current.clients.map((client) => client.id === id ? { ...client, ...updates } : client) })),
      submitVerification: (id, documents) => {
        if (state.user?.role !== "translator" || state.user.id !== id) return { ok: false, message: "Only the translator can submit their own credentials." };
        if (documents.length === 0) return { ok: false, message: "Upload at least one credential document before submitting." };
        setState((current) => {
          if (current.user?.role !== "translator" || current.user.id !== id) return current;
          return {
            ...current,
            translators: current.translators.map((translator) => translator.id === id
              ? { ...translator, verification: "Pending Review", verificationNote: "", certificates: documents }
              : translator),
          };
        });
        return { ok: true, message: "Credentials submitted for Admin review." };
      },
      reviewVerification: (id, status, note) => {
        if (state.user?.role !== "admin") return { ok: false, message: "Only an Admin can review translator credentials." };
        if (!state.translators.some((translator) => translator.id === id)) return { ok: false, message: "Translator not found." };
        setState((current) => {
          if (current.user?.role !== "admin") return current;
          return {
            ...current,
            translators: current.translators.map((translator) => translator.id === id
              ? { ...translator, verification: status, verificationNote: note ?? "" }
              : translator),
          };
        });
        return { ok: true, message: status === "Verified" ? "Translator verified." : "Verification rejected." };
      },
      submitReview: (orderId, rating, text) => {
        const order = state.orders.find((item) => item.id === orderId);
        if (state.user?.role !== "client" || !order || order.clientId !== state.user.id) {
          return { ok: false, message: "Only the order's client can review this translation." };
        }
        if (order.status !== "Completed" || order.translatedDocuments.length === 0) {
          return { ok: false, message: "You can review a translator after the completed order's translated documents are available." };
        }
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
          return { ok: false, message: "Choose a rating from 1 to 5 stars." };
        }
        const translator = state.translators.find((item) => item.id === order.translatorId);
        if (!translator) return { ok: false, message: "Translator not found." };
        if (translator.reviews.some((review) => review.orderId === orderId)) {
          return { ok: false, message: "This order has already been reviewed." };
        }
        const review: Review = {
          id: `review-${Date.now()}`,
          orderId,
          author: state.user.name,
          rating,
          text: text.trim(),
          date: nowLabel(),
        };
        setState((current) => ({
          ...current,
          orders: current.orders.map((item) =>
            item.id === orderId ? { ...item, review } : item,
          ),
          translators: current.translators.map((item) => {
            if (item.id !== order.translatorId) return item;
            const reviews = [review, ...item.reviews];
            return {
              ...item,
              reviews,
              reviewCount: reviews.length,
              rating: Math.round((reviews.reduce((sum, itemReview) => sum + itemReview.rating, 0) / reviews.length) * 10) / 10,
            };
          }),
        }));
        return { ok: true, message: "Your review has been submitted." };
      },
      sendMessage: (conversationId, text, attachment) => {
        if (!text.trim() && !attachment) return;
        const senderId = state.user?.id ?? "c1";
        setState((current) => ({
          ...current,
          conversations: current.conversations.map((conversation) => conversation.id === conversationId ? {
            ...conversation,
            messages: [...conversation.messages, { id: `msg-${Date.now()}`, senderId, text: text.trim(), time: nowLabel(), ...(attachment ? { attachment } : {}), readBy: [senderId] }],
          } : conversation),
        }));
      },
      markConversationRead: (conversationId) => {
        const readerId = state.user?.id;
        if (!readerId) return;
        setState((current) => ({ ...current, conversations: current.conversations.map((conversation) => conversation.id === conversationId ? { ...conversation, messages: conversation.messages.map((message) => message.readBy.includes(readerId) ? message : { ...message, readBy: [...message.readBy, readerId] }) } : conversation) }));
      },
      requestPayout: (amount, method) => {
        const translatorId = state.user?.role === "translator" ? state.user.id : "t1";
        const payout: PayoutRequest = { id: `WD-${Date.now()}`, translatorId, amount, date: nowLabel().slice(0, 10), status: "Pending", method };
        setState((current) => ({ ...current, payouts: [payout, ...current.payouts] }));
      },
      reviewPayout: (id, status) => setState((current) => ({ ...current, payouts: current.payouts.map((payout) => payout.id === id ? { ...payout, status } : payout) })),
      setCommissionRate: (rate) => setState((current) => ({ ...current, commissionRate: Math.min(50, Math.max(0, rate)) })),
      resetDemo: () => {
        localStorage.removeItem(STORAGE_KEY);
        setState((current) => ({ ...freshState(), user: current.user }));
      },
    };
  }, [state, hydrated]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
}
