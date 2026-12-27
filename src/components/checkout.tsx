import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Building2, Check, CreditCard, Info, Landmark, LockKeyhole, ShieldCheck, Smartphone, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/brand";
import { StatusBadge } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/AppContext";
import { formatDZD, getPaymentDue, splitOrderAmount } from "@/lib/order-utils";
import { cn } from "@/lib/utils";
import type { PaymentMethod } from "@/types";

const methods: { id: PaymentMethod; label: string; description: string; icon: typeof CreditCard }[] = [
  { id: "CIB", label: "CIB", description: "Simulated interbank card payment", icon: CreditCard },
  { id: "Edahabia", label: "Edahabia", description: "Simulated Algérie Poste card payment", icon: Smartphone },
  { id: "Bank Transfer", label: "Bank Transfer", description: "Simulated transfer confirmation", icon: Landmark },
];

export function CheckoutPage({ orderId }: { orderId: string }) {
  const { user, orders, translators, processPayment, commissionRate } = useApp();
  const navigate = useNavigate();
  const order = orders.find((item) => item.id === orderId);
  const [method, setMethod] = useState<PaymentMethod>("CIB");
  const [outcome, setOutcome] = useState<"success" | "failure">("success");
  const [processing, setProcessing] = useState(false);
  if (!order) return <div className="flex min-h-screen items-center justify-center"><div className="text-center"><h1 className="text-2xl font-bold">Order not found</h1><Button asChild className="mt-5"><Link to="/dashboard">Return to dashboard</Link></Button></div></div>;
  const amountDue = getPaymentDue(order);
  const canPay = user?.role === "client" && user.id === order.clientId && amountDue > 0;
  const translator = translators.find((item) => item.id === order.translatorId);
  const amounts = splitOrderAmount(order.price, commissionRate);

  const pay = () => {
    setProcessing(true);
    window.setTimeout(() => {
      const success = processPayment(order.id, method, outcome === "success");
      setProcessing(false);
      if (success) {
        toast.success("Simulated payment successful", { description: `${formatDZD(amountDue)} recorded via ${method}.` });
        void navigate({ to: "/orders/$orderId", params: { orderId: order.id } });
      } else {
        toast.error("Simulated payment declined", { description: "No order payment was completed. Choose retry to test a successful payment." });
        void navigate({ to: "/orders/$orderId", params: { orderId: order.id } });
      }
    }, 650);
  };

  return <div className="min-h-screen bg-secondary/35"><header className="border-b bg-background"><div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between px-5"><Logo /><span className="flex items-center gap-2 text-xs font-medium text-muted-foreground"><LockKeyhole className="size-4 text-success" />Prototype checkout</span></div></header><main className="mx-auto max-w-6xl px-5 py-8 lg:py-12"><Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground"><Link to="/orders/$orderId" params={{ orderId: order.id }}><ArrowLeft />Back to order</Link></Button>{!canPay ? <div className="surface-card mt-6 p-6"><h1 className="text-xl font-bold">Payment unavailable</h1><p className="mt-2 text-sm text-muted-foreground">Only the client can pay the amount due at the current order stage.</p></div> : <><div className="mt-5"><h1 className="font-display text-3xl font-extrabold">Review and simulate payment</h1><p className="mt-2 text-sm text-muted-foreground">No real banking details or funds are used in this frontend prototype.</p></div><div className="mt-8 grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_22rem]"><section className="surface-card p-6 sm:p-8"><div className="flex items-center gap-3 rounded-xl border border-warning/20 bg-warning-soft p-4"><Info className="size-5 shrink-0 text-warning-foreground" /><p className="text-xs leading-5 text-warning-foreground"><strong>Payment simulation only.</strong> CIB, Edahabia and bank transfer are visual demonstrations. Do not enter real financial information.</p></div><h2 className="mt-7 text-base font-bold">Choose a payment method</h2><div className="mt-4 grid gap-3 sm:grid-cols-3">{methods.map((item) => { const Icon = item.icon; return <button key={item.id} onClick={() => setMethod(item.id)} className={cn("relative rounded-xl border p-4 text-left transition hover:border-primary/35", method === item.id ? "border-primary bg-primary-soft ring-1 ring-primary" : "bg-background")}><Icon className={cn("size-5", method === item.id ? "text-primary" : "text-muted-foreground")} /><p className="mt-3 text-sm font-bold">{item.label}</p><p className="mt-1 text-[10px] leading-4 text-muted-foreground">{item.description}</p>{method === item.id && <span className="absolute right-3 top-3 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="size-2.5" /></span>}</button>; })}</div><div className="mt-7 border-t pt-6"><h2 className="text-base font-bold">Test outcome</h2><p className="mt-1 text-xs text-muted-foreground">Choose which result this simulated checkout should record.</p><div className="mt-4 grid grid-cols-2 gap-3"><button onClick={() => setOutcome("success")} className={cn("flex items-center gap-3 rounded-xl border p-3 text-left", outcome === "success" && "border-success bg-success-soft")}><Check className={cn("size-5", outcome === "success" ? "text-success-foreground" : "text-muted-foreground")} /><div><p className="text-sm font-semibold">Successful payment</p><p className="mt-0.5 text-[10px] text-muted-foreground">{order.status === "Awaiting Payment" ? "Translation starts after this deposit" : "Final document access is unlocked"}</p></div></button><button onClick={() => setOutcome("failure")} className={cn("flex items-center gap-3 rounded-xl border p-3 text-left", outcome === "failure" && "border-destructive bg-destructive/10")}><XCircle className={cn("size-5", outcome === "failure" ? "text-destructive" : "text-muted-foreground")} /><div><p className="text-sm font-semibold">Failed payment</p><p className="mt-0.5 text-[10px] text-muted-foreground">You can retry the amount due</p></div></button></div></div></section><aside className="surface-card p-6"><div className="flex items-center justify-between"><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Order summary</p><StatusBadge status={order.status} /></div><h2 className="mt-4 text-lg font-bold">{order.title}</h2><p className="mt-1 text-xs text-muted-foreground">{order.id} · {translator?.name}</p><div className="mt-5 space-y-3 border-y py-5 text-sm"><div className="flex justify-between"><span className="text-muted-foreground">Language pair</span><span className="font-medium">{order.sourceLanguage} → {order.targetLanguage}</span></div><div className="flex justify-between"><span className="text-muted-foreground">Documents</span><span className="font-medium">{order.documents.length}</span></div><div className="flex justify-between"><span className="text-muted-foreground">Deadline</span><span className="font-medium">{order.deadline}</span></div></div><div className="mt-5 space-y-3 text-sm"><div className="flex justify-between"><span className="text-muted-foreground">Order total</span><span className="font-semibold">{formatDZD(order.price)}</span></div><div className="flex justify-between"><span className="text-muted-foreground">Already paid</span><span>{formatDZD(order.paidAmount)}</span></div><div className="flex justify-between text-xs"><span className="text-muted-foreground">Included platform fee ({commissionRate}%)</span><span>{formatDZD(amounts.commission)}</span></div><div className="flex justify-between text-xs"><span className="text-muted-foreground">Translator receives</span><span>{formatDZD(amounts.translatorNet)}</span></div></div><div className="mt-5 flex items-end justify-between border-t pt-5"><span className="text-sm font-semibold">{order.status === "Awaiting Payment" ? "50% deposit due" : "Final balance due"}</span><span className="font-display text-2xl font-extrabold text-primary">{formatDZD(amountDue)}</span></div><Button onClick={pay} disabled={processing} size="lg" className="mt-6 h-12 w-full rounded-xl">{processing ? "Processing simulation…" : `Simulate ${outcome} payment`}<ArrowRight /></Button><p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-muted-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />A successful simulation records this payment in the order and transaction history.</p></aside></div></>}</main></div>;
}
