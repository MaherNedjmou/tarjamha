import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, CalendarClock, CheckCircle2, CircleDollarSign, ClipboardList, Clock3, FileText, Hourglass, TrendingUp, Users, WalletCards } from "lucide-react";
import { DashboardPageHeader } from "@/components/dashboard-layout";
import { EmptyState, OrderTable, StatCard, TranslatorCard } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/AppContext";
import { formatDZD, isActiveOrder, splitOrderAmount } from "@/lib/order-utils";
import type { Order } from "@/types";

export function DashboardHome() {
  const { user } = useApp();
  const role = user?.role ?? "client";
  if (role === "admin") return <AdminHome />;
  if (role === "translator") return <TranslatorHome />;
  return <ClientHome />;
}

function ClientHome() {
  const { user, orders, translators } = useApp();
  const recommendedTranslators = useMemo(() => {
    const verified = translators.filter(
      (translator) => translator.verification === "Verified",
    );
    for (let index = verified.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      const current = verified[index];
      const target = verified[randomIndex];
      if (current && target) {
        verified[index] = target;
        verified[randomIndex] = current;
      }
    }
    return verified.slice(0, 3);
  }, [translators]);
  const clientId = user?.id ?? "c1";
  const own = orders.filter((order) => order.clientId === clientId);
  const firstName = user?.name.split(" ")[0] ?? "Amine";
  return <><DashboardPageHeader title={`Good morning, ${firstName}`} description="Here's what's happening with your translation projects." action={<Button asChild className="rounded-lg"><Link to="/dashboard/$section" params={{ section: "find" }}>Find a translator<ArrowRight /></Link></Button>} /><div className="grid grid-cols-2 gap-4 xl:grid-cols-4"><StatCard label="Total Orders" value={own.length} icon={<ClipboardList className="size-5" />} detail="All translation requests" /><StatCard label="Active Orders" value={own.filter(isActiveOrder).length} icon={<Clock3 className="size-5" />} detail="Currently moving forward" tone="violet" /><StatCard label="Completed" value={own.filter((order) => order.status === "Completed").length} icon={<CheckCircle2 className="size-5" />} detail="Accepted deliveries" tone="green" /><StatCard label="Pending" value={own.filter((order) => order.status === "Pending").length} icon={<Hourglass className="size-5" />} detail="Awaiting translator review" tone="amber" /></div><div className="mt-7 grid items-start gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(18rem,.5fr)]"><section><div className="mb-4 flex items-center justify-between"><h2 className="text-base font-bold">Recent orders</h2><Button asChild variant="ghost" size="sm" className="text-primary"><Link to="/dashboard/$section" params={{ section: "orders" }}>View all<ArrowRight /></Link></Button></div><OrderTable orders={own.slice(0, 5)} /></section><DeadlinePanel orders={own} /></div><section className="mt-8"><div className="mb-4 flex items-center justify-between"><div><h2 className="text-base font-bold">Recommended translators</h2><p className="mt-1 text-xs text-muted-foreground">Highly rated experts for your next project</p></div><Button asChild variant="ghost" size="sm" className="text-primary"><Link to="/dashboard/$section" params={{ section: "find" }}>Explore all<ArrowRight /></Link></Button></div><div className="grid gap-5 lg:grid-cols-2 2xl:grid-cols-3">{recommendedTranslators.map((translator) => <TranslatorCard key={translator.id} translator={translator} profileRoute="client" />)}</div></section></>;
}

function TranslatorHome() {
  const { user, orders, transactions, payouts, commissionRate } = useApp();
  const translatorId = user?.id ?? "t1";
  const own = orders.filter((order) => order.translatorId === translatorId);
  const paid = transactions.filter((transaction) => transaction.translatorId === translatorId && transaction.type === "Payment" && transaction.status === "Completed");
  const gross = paid.reduce((sum, transaction) => sum + transaction.amount, 0);
  const earnings = splitOrderAmount(gross, commissionRate).translatorNet;
  const pendingRequests = own.filter((order) => order.status === "Pending").length;
  return <><DashboardPageHeader title={`Welcome back, ${user?.name.split(" ")[0] ?? "Sarah"}`} description="Manage your requests, deliveries and upcoming deadlines." action={<Button asChild className="rounded-lg"><Link to="/dashboard/$section" params={{ section: "requests" }}>Review requests{pendingRequests > 0 && <span className="rounded-full bg-primary-foreground/20 px-1.5 text-xs">{pendingRequests}</span>}</Link></Button>} /><div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5"><StatCard label="Total Orders" value={own.length} icon={<ClipboardList className="size-5" />} /><StatCard label="Active Orders" value={own.filter(isActiveOrder).length} icon={<Clock3 className="size-5" />} tone="violet" /><StatCard label="Completed" value={own.filter((order) => order.status === "Completed").length} icon={<CheckCircle2 className="size-5" />} tone="green" /><StatCard label="Pending Requests" value={pendingRequests} icon={<Hourglass className="size-5" />} tone="amber" /><StatCard label="Total Earnings" value={formatDZD(earnings)} icon={<CircleDollarSign className="size-5" />} tone="green" /></div><div className="mt-7 grid items-start gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(18rem,.5fr)]"><section><div className="mb-4 flex items-center justify-between"><h2 className="text-base font-bold">Recent orders</h2><Button asChild variant="ghost" size="sm" className="text-primary"><Link to="/dashboard/$section" params={{ section: "orders" }}>View all<ArrowRight /></Link></Button></div><OrderTable orders={own.slice(0, 5)} /></section><DeadlinePanel orders={own} /></div><div className="mt-6 grid gap-4 md:grid-cols-3"><MiniInfo icon={<WalletCards />} label="Approved payouts" value={formatDZD(payouts.filter((payout) => payout.translatorId === translatorId && payout.status === "Approved").reduce((sum, payout) => sum + payout.amount, 0))} /><MiniInfo icon={<TrendingUp />} label="Average order value" value={formatDZD(paid.length ? Math.round(gross / paid.length) : 0)} /><MiniInfo icon={<BadgeCheck />} label="Profile status" value="Verified professional" /></div></>;
}

function AdminHome() {
  const { clients, translators, orders, transactions, commissionRate } = useApp();
  const completedPayments = transactions.filter((transaction) => transaction.type === "Payment" && transaction.status === "Completed");
  const volume = completedPayments.reduce((sum, transaction) => sum + transaction.amount, 0);
  const revenue = splitOrderAmount(volume, commissionRate).commission;
  const statusCounts = ["Pending", "In Progress", "Submitted", "Completed", "Disputed"].map((status) => ({ status, count: orders.filter((order) => order.status === status).length }));
  const max = Math.max(1, ...statusCounts.map((item) => item.count));
  return <><DashboardPageHeader title="Platform overview" description="Monitor marketplace activity, quality and financial performance." action={<Button asChild variant="outline" className="rounded-lg"><Link to="/dashboard/$section" params={{ section: "reports" }}>View reports<ArrowRight /></Link></Button>} /><div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5"><StatCard label="Total Users" value={clients.length + translators.length + 1} icon={<Users className="size-5" />} /><StatCard label="Translators" value={translators.length} icon={<FileText className="size-5" />} tone="violet" /><StatCard label="Verified" value={translators.filter((translator) => translator.verification === "Verified").length} icon={<BadgeCheck className="size-5" />} tone="green" /><StatCard label="Pending Verification" value={translators.filter((translator) => translator.verification === "Pending Review").length} icon={<Hourglass className="size-5" />} tone="amber" /><StatCard label="Clients" value={clients.length} icon={<Users className="size-5" />} /></div><div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4"><StatCard label="Total Orders" value={orders.length} icon={<ClipboardList className="size-5" />} /><StatCard label="Active Orders" value={orders.filter(isActiveOrder).length} icon={<Clock3 className="size-5" />} tone="violet" /><StatCard label="Completed Orders" value={orders.filter((order) => order.status === "Completed").length} icon={<CheckCircle2 className="size-5" />} tone="green" /><StatCard label="Platform Revenue" value={formatDZD(revenue)} icon={<CircleDollarSign className="size-5" />} tone="green" /></div><div className="mt-7 grid gap-6 xl:grid-cols-[1fr_.65fr]"><section className="surface-card p-5 sm:p-6"><div className="flex items-center justify-between"><div><h2 className="text-base font-bold">Order activity</h2><p className="mt-1 text-xs text-muted-foreground">Current distribution by key status</p></div><ClipboardList className="size-5 text-primary" /></div><div className="mt-7 flex h-52 items-end gap-4 sm:gap-7">{statusCounts.map((item) => <div key={item.status} className="flex h-full flex-1 flex-col justify-end text-center"><p className="mb-2 text-xs font-bold">{item.count}</p><div className="mx-auto w-full max-w-12 rounded-t-lg bg-primary/80 transition-all" style={{ height: `${Math.max(8, (item.count / max) * 135)}px` }} /><p className="mt-3 truncate text-[10px] text-muted-foreground sm:text-xs">{item.status}</p></div>)}</div></section><section className="surface-card p-5 sm:p-6"><h2 className="text-base font-bold">Financial snapshot</h2><p className="mt-1 text-xs text-muted-foreground">Derived from completed transactions</p><div className="mt-6 space-y-5"><FinanceRow label="Transaction volume" value={formatDZD(volume)} /><FinanceRow label={`Commission (${commissionRate}%)`} value={formatDZD(revenue)} /><FinanceRow label="Translator net" value={formatDZD(volume - revenue)} /><FinanceRow label="Completed payments" value={String(completedPayments.length)} /></div><Button asChild variant="outline" className="mt-6 w-full rounded-lg"><Link to="/dashboard/$section" params={{ section: "transactions" }}>View transactions<ArrowRight /></Link></Button></section></div><section className="mt-7"><div className="mb-4 flex items-center justify-between"><h2 className="text-base font-bold">Latest orders</h2><Button asChild variant="ghost" size="sm" className="text-primary"><Link to="/dashboard/$section" params={{ section: "orders" }}>Manage all<ArrowRight /></Link></Button></div><OrderTable orders={orders.slice(0, 6)} showParties profileFrom="overview" /></section></>;
}

function DeadlinePanel({ orders }: { orders: Order[] }) {
  const upcoming = orders.filter((order) => isActiveOrder(order)).slice(0, 4);
  return <section className="surface-card p-5"><div className="flex items-center gap-2"><CalendarClock className="size-5 text-primary" /><h2 className="text-base font-bold">Upcoming deadlines</h2></div><div className="mt-5 space-y-4">{upcoming.length ? upcoming.map((order) => <Link key={order.id} to="/orders/$orderId" params={{ orderId: order.id }} className="block rounded-xl border p-3 transition hover:border-primary/30 hover:bg-primary-soft/25"><div className="flex items-center justify-between gap-2"><p className="text-xs font-bold text-primary">{order.id}</p><span className="text-[10px] text-muted-foreground">{order.deadline}</span></div><p className="mt-2 truncate text-sm font-semibold">{order.title}</p><p className="mt-2 text-xs font-medium text-muted-foreground">{order.status}</p></Link>) : <p className="text-sm text-muted-foreground">No active deadlines.</p>}</div></section>;
}

function MiniInfo({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="surface-card flex items-center gap-4 p-5"><span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary [&>svg]:size-5">{icon}</span><div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-sm font-bold">{value}</p></div></div>;
}

function FinanceRow({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between border-b pb-4 text-sm last:border-0"><span className="text-muted-foreground">{label}</span><span className="font-bold">{value}</span></div>;
}
