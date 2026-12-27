import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDownLeft, ArrowRight, ArrowUpRight, Banknote, CheckCircle2, CircleDollarSign, Clock3, CreditCard, Download, Landmark, ReceiptText, WalletCards } from "lucide-react";
import { toast } from "sonner";
import { DashboardPageHeader } from "@/components/dashboard-layout";
import { AdminTranslatorProfileLink, ConfirmAction, EmptyState, StatCard, StatusBadge } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useApp } from "@/context/AppContext";
import { formatDZD, getPaymentDue, splitOrderAmount } from "@/lib/order-utils";
import type { PayoutRequest } from "@/types";

export function ClientPaymentsPage() {
  const { user, orders, transactions } = useApp();
  const clientId = user?.id ?? "c1";
  const ownOrders = orders.filter((order) => order.clientId === clientId);
  const ownTransactions = transactions.filter((transaction) => transaction.clientId === clientId);
  const totalSpent = ownTransactions.filter((transaction) => transaction.type === "Payment" && transaction.status === "Completed").reduce((sum, transaction) => sum + transaction.amount, 0);
  const pending = ownOrders.filter((order) => order.status === "Awaiting Payment" || order.status === "Awaiting Final Payment");
  const pendingAmount = pending.reduce((sum, order) => sum + getPaymentDue(order), 0);
  return <>
    <DashboardPageHeader title="Payments" description="Review deposit and balance payments and your simulated payment history." />
    <div className="grid gap-4 sm:grid-cols-3">
      <StatCard label="Total Spent" value={formatDZD(totalSpent)} icon={<WalletCards className="size-5" />} tone="green" />
      <StatCard label="Pending Payments" value={formatDZD(pendingAmount)} icon={<Clock3 className="size-5" />} tone="amber" />
      <StatCard label="Completed Payments" value={ownTransactions.filter((transaction) => transaction.status === "Completed").length} icon={<CheckCircle2 className="size-5" />} />
    </div>
    {pending.length > 0 && <section className="mt-7">
      <h2 className="mb-4 text-base font-bold">Awaiting your payment</h2>
      <div className="grid gap-4 lg:grid-cols-2">{pending.map((order) => <div key={order.id} className="surface-card flex items-center gap-4 p-5">
        <span className="flex size-10 items-center justify-center rounded-xl bg-violet-soft text-violet"><ReceiptText className="size-5" /></span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{order.title}</p>
          <p className="mt-1 text-xs text-muted-foreground">{order.id} · {order.status === "Awaiting Payment" ? "50% deposit" : "Final balance"} · {formatDZD(getPaymentDue(order))} due</p>
        </div>
        <Button asChild size="sm" className="rounded-lg"><Link to="/checkout/$orderId" params={{ orderId: order.id }}>Pay now<ArrowRight /></Link></Button>
      </div>)}</div>
    </section>}
    <section className="mt-7">
      <h2 className="mb-4 text-base font-bold">Payment history</h2>
      {ownTransactions.length ? <div className="surface-card overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="border-b bg-secondary/60 text-xs text-muted-foreground"><tr><th className="px-5 py-3.5">Transaction</th><th className="px-5 py-3.5">Order ID</th><th className="px-5 py-3.5">Date</th><th className="px-5 py-3.5">Method</th><th className="px-5 py-3.5">Amount</th><th className="px-5 py-3.5">Status</th></tr></thead><tbody className="divide-y">{ownTransactions.map((transaction) => <tr key={transaction.id}><td className="px-5 py-4"><span className="font-semibold">{transaction.id}</span><span className="mt-1 block text-xs text-muted-foreground">{transaction.type}</span></td><td className="px-5 py-4"><Link to="/orders/$orderId" params={{ orderId: transaction.orderId }} className="font-medium text-primary hover:underline">{transaction.orderId}</Link></td><td className="px-5 py-4 text-xs text-muted-foreground">{transaction.date}</td><td className="px-5 py-4 text-xs">{transaction.method}</td><td className="px-5 py-4 font-semibold">{transaction.type === "Refund" ? "−" : ""}{formatDZD(transaction.amount)}</td><td className="px-5 py-4"><StatusBadge status={transaction.status} /></td></tr>)}</tbody></table></div></div> : <EmptyState title="No payments yet" description="Completed and failed payment simulations will appear here." />}
    </section>
  </>;
}

export function TranslatorEarningsPage() {
  const { user, orders, transactions, payouts, commissionRate, requestPayout } = useApp();
  const translatorId = user?.id ?? "t1";
  const ownOrders = orders.filter((order) => order.translatorId === translatorId);
  const payments = transactions.filter((transaction) => transaction.translatorId === translatorId && transaction.type === "Payment" && transaction.status === "Completed");
  const gross = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const total = splitOrderAmount(gross, commissionRate).translatorNet;
  const completedGross = payments.filter((payment) => ownOrders.find((order) => order.id === payment.orderId)?.status === "Completed").reduce((sum, payment) => sum + payment.amount, 0);
  const completedNet = splitOrderAmount(completedGross, commissionRate).translatorNet;
  const requested = payouts.filter((payout) => payout.translatorId === translatorId && payout.status !== "Rejected").reduce((sum, payout) => sum + payout.amount, 0);
  const available = Math.max(0, completedNet - requested);
  const pending = Math.max(0, total - completedNet);
  return <><DashboardPageHeader title="My earnings" description="Track net income, pending balances and simulated withdrawal requests." action={<WithdrawalDialog available={available} onSubmit={(amount, method) => { requestPayout(amount, method); toast.success("Withdrawal request submitted for Admin review"); }} />} /><div className="grid grid-cols-2 gap-4 xl:grid-cols-4"><StatCard label="Total Earnings" value={formatDZD(total)} icon={<CircleDollarSign className="size-5" />} tone="green" detail={`After ${commissionRate}% platform commission`} /><StatCard label="Available Balance" value={formatDZD(available)} icon={<WalletCards className="size-5" />} /><StatCard label="Pending Balance" value={formatDZD(pending)} icon={<Clock3 className="size-5" />} tone="amber" /><StatCard label="Completed Payments" value={payments.length} icon={<CheckCircle2 className="size-5" />} tone="violet" /></div><section className="mt-7"><h2 className="mb-4 text-base font-bold">Transaction history</h2>{payments.length ? <div className="surface-card overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="border-b bg-secondary/60 text-xs text-muted-foreground"><tr><th className="px-5 py-3.5">Order</th><th className="px-5 py-3.5">Date</th><th className="px-5 py-3.5">Gross amount</th><th className="px-5 py-3.5">Platform fee</th><th className="px-5 py-3.5">Net earnings</th><th className="px-5 py-3.5">Status</th></tr></thead><tbody className="divide-y">{payments.map((payment) => { const amounts = splitOrderAmount(payment.amount, commissionRate); const order = ownOrders.find((item) => item.id === payment.orderId); return <tr key={payment.id}><td className="px-5 py-4"><Link to="/orders/$orderId" params={{ orderId: payment.orderId }} className="font-semibold text-primary">{payment.orderId}</Link><p className="mt-1 max-w-48 truncate text-xs text-muted-foreground">{order?.title}</p></td><td className="px-5 py-4 text-xs text-muted-foreground">{payment.date}</td><td className="px-5 py-4">{formatDZD(payment.amount)}</td><td className="px-5 py-4 text-xs text-muted-foreground">−{formatDZD(amounts.commission)}</td><td className="px-5 py-4 font-bold text-success-foreground">+{formatDZD(amounts.translatorNet)}</td><td className="px-5 py-4"><StatusBadge status={order?.status === "Completed" ? "Available" : "Pending"} /></td></tr>; })}</tbody></table></div></div> : <EmptyState title="No earnings yet" description="Paid translation orders will appear in your transaction history." />}</section><section className="mt-7"><h2 className="mb-4 text-base font-bold">Withdrawal requests</h2><PayoutTable payouts={payouts.filter((payout) => payout.translatorId === translatorId)} /></section></>;
}

function WithdrawalDialog({ available, onSubmit }: { available: number; onSubmit: (amount: number, method: PayoutRequest["method"]) => void }) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(available);
  const [method, setMethod] = useState<PayoutRequest["method"]>("Bank Transfer");
  const [error, setError] = useState("");
  const submit = () => {
    if (amount <= 0 || amount > available) return setError(`Enter an amount between 1 and ${formatDZD(available)}.`);
    onSubmit(amount, method); setOpen(false);
  };
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button className="rounded-lg" disabled={available <= 0}><ArrowUpRight />Request withdrawal</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Request a simulated withdrawal</DialogTitle><DialogDescription>Available balance: {formatDZD(available)}. Admin will review this request.</DialogDescription></DialogHeader><div><Label htmlFor="withdraw-amount" className="field-label">Amount (DA)</Label><Input id="withdraw-amount" type="number" min="1" max={available} value={amount} onChange={(event) => setAmount(Number(event.target.value))} /></div><div><Label className="field-label">Destination</Label><Select value={method} onValueChange={(value) => setMethod(value as PayoutRequest["method"])}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Bank Transfer">Bank Transfer</SelectItem><SelectItem value="CCP">CCP</SelectItem></SelectContent></Select></div>{error && <p className="text-xs text-destructive">{error}</p>}<DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={submit}>Submit request</Button></DialogFooter></DialogContent></Dialog>;
}

export function PayoutTable({ payouts, admin = false }: { payouts: PayoutRequest[]; admin?: boolean }) {
  const { translators, reviewPayout } = useApp();
  if (!payouts.length) return <EmptyState title="No withdrawal requests" description="Simulated withdrawal requests will appear here." />;
  return <div className="surface-card overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="border-b bg-secondary/60 text-xs text-muted-foreground"><tr><th className="px-5 py-3.5">Request</th>{admin && <th className="px-5 py-3.5">Translator</th>}<th className="px-5 py-3.5">Date</th><th className="px-5 py-3.5">Method</th><th className="px-5 py-3.5">Amount</th><th className="px-5 py-3.5">Status</th>{admin && <th className="px-5 py-3.5">Actions</th>}</tr></thead><tbody className="divide-y">{payouts.map((payout) => { const translator = translators.find((item) => item.id === payout.translatorId); return <tr key={payout.id}><td className="px-5 py-4 font-semibold">{payout.id}</td>{admin && <td className="px-5 py-4">{translator ? <AdminTranslatorProfileLink translatorId={translator.id} from="payouts">{translator.name}</AdminTranslatorProfileLink> : "Unknown translator"}</td>}<td className="px-5 py-4 text-xs text-muted-foreground">{payout.date}</td><td className="px-5 py-4 text-xs">{payout.method}</td><td className="px-5 py-4 font-semibold">{formatDZD(payout.amount)}</td><td className="px-5 py-4"><StatusBadge status={payout.status} /></td>{admin && <td className="px-5 py-4">{payout.status === "Pending" ? <div className="flex gap-2"><ConfirmAction trigger={<Button size="sm">Approve</Button>} title="Approve payout" description={`Approve this simulated ${formatDZD(payout.amount)} withdrawal request?`} onConfirm={() => { reviewPayout(payout.id, "Approved"); toast.success("Payout approved"); }} /><ConfirmAction destructive trigger={<Button size="sm" variant="outline" className="text-destructive">Reject</Button>} title="Reject payout" description="Reject this simulated withdrawal request?" onConfirm={() => { reviewPayout(payout.id, "Rejected"); toast.success("Payout rejected"); }} /></div> : <span className="text-xs text-muted-foreground">Reviewed</span>}</td>}</tr>; })}</tbody></table></div></div>;
}

export function AdminTransactionsPage() {
  const { transactions, payouts, commissionRate } = useApp();
  const payments = transactions.filter((transaction) => transaction.type === "Payment" && transaction.status === "Completed");
  const volume = payments.reduce((sum, transaction) => sum + transaction.amount, 0);
  const commission = splitOrderAmount(volume, commissionRate).commission;
  const refunds = transactions.filter((transaction) => transaction.type === "Refund").reduce((sum, transaction) => sum + transaction.amount, 0);
  const pendingPayouts = payouts.filter((payout) => payout.status === "Pending").reduce((sum, payout) => sum + payout.amount, 0);
  return <><DashboardPageHeader title="Transactions" description="Monitor transaction volume, commissions, refunds and payout obligations." /><div className="grid grid-cols-2 gap-4 xl:grid-cols-5"><StatCard label="Platform Revenue" value={formatDZD(commission)} icon={<CircleDollarSign className="size-5" />} tone="green" /><StatCard label="Transaction Volume" value={formatDZD(volume)} icon={<ReceiptText className="size-5" />} /><StatCard label="Commissions" value={`${commissionRate}%`} icon={<Landmark className="size-5" />} tone="violet" /><StatCard label="Pending Payouts" value={formatDZD(pendingPayouts)} icon={<Clock3 className="size-5" />} tone="amber" /><StatCard label="Refunds" value={formatDZD(refunds)} icon={<ArrowDownLeft className="size-5" />} /></div><div className="mt-7 surface-card overflow-hidden"><div className="border-b p-5"><h2 className="text-base font-bold">Recent transactions</h2><p className="mt-1 text-xs text-muted-foreground">All values derive from order and payment activity</p></div><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b bg-secondary/60 text-xs text-muted-foreground"><tr><th className="px-5 py-3.5">Transaction</th><th className="px-5 py-3.5">Order</th><th className="px-5 py-3.5">Type</th><th className="px-5 py-3.5">Method</th><th className="px-5 py-3.5">Date</th><th className="px-5 py-3.5">Amount</th><th className="px-5 py-3.5">Status</th></tr></thead><tbody className="divide-y">{transactions.map((transaction) => <tr key={transaction.id}><td className="px-5 py-4 font-semibold">{transaction.id}</td><td className="px-5 py-4"><Link to="/orders/$orderId" params={{ orderId: transaction.orderId }} className="text-primary">{transaction.orderId}</Link></td><td className="px-5 py-4 text-xs">{transaction.type}</td><td className="px-5 py-4 text-xs">{transaction.method}</td><td className="px-5 py-4 text-xs text-muted-foreground">{transaction.date}</td><td className="px-5 py-4 font-semibold">{formatDZD(transaction.amount)}</td><td className="px-5 py-4"><StatusBadge status={transaction.status} /></td></tr>)}</tbody></table></div></div></>;
}
