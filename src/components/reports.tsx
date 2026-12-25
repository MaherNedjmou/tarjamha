import { ArrowDownToLine, BadgeCheck, CircleDollarSign, ClipboardList, Users } from "lucide-react";
import { toast } from "sonner";
import { DashboardPageHeader } from "@/components/dashboard-layout";
import { StatCard } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/AppContext";
import { DOMAINS } from "@/data/constants";
import { formatDZD, splitOrderAmount } from "@/lib/order-utils";

export function ReportsPage() {
  const { orders, transactions, translators, clients, commissionRate } = useApp();
  const payments = transactions.filter((transaction) => transaction.type === "Payment" && transaction.status === "Completed");
  const volume = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const commission = splitOrderAmount(volume, commissionRate).commission;
  const domainData = DOMAINS.map((domain) => {
    const domainOrders = orders.filter((order) => order.domain === domain);
    const ids = new Set(domainOrders.map((order) => order.id));
    const total = payments.filter((payment) => ids.has(payment.orderId)).reduce((sum, payment) => sum + payment.amount, 0);
    return { domain, orders: domainOrders.length, total };
  }).filter((item) => item.orders > 0).sort((a, b) => b.total - a.total);
  const max = Math.max(1, ...domainData.map((item) => item.total));
  const methods = ["CIB", "Edahabia", "Bank Transfer"].map((method) => ({ method, amount: payments.filter((payment) => payment.method === method).reduce((sum, payment) => sum + payment.amount, 0) }));

  const exportReport = () => {
    const rows = [["Domain", "Orders", "Completed payment volume (DA)", "Platform commission (DA)"], ...domainData.map((item) => [item.domain, String(item.orders), String(item.total), String(splitOrderAmount(item.total, commissionRate).commission)])];
    const csv = rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "tarjamha-platform-report.csv"; anchor.click(); URL.revokeObjectURL(url);
    toast.success("Platform report downloaded");
  };

  return <><DashboardPageHeader title="Platform reports" description="Domain, payment and marketplace insights derived from current mock activity." action={<Button onClick={exportReport} className="rounded-lg"><ArrowDownToLine />Export CSV</Button>} /><div className="grid grid-cols-2 gap-4 xl:grid-cols-4"><StatCard label="Total Users" value={clients.length + translators.length + 1} icon={<Users className="size-5" />} /><StatCard label="Orders" value={orders.length} icon={<ClipboardList className="size-5" />} tone="violet" /><StatCard label="Payment Volume" value={formatDZD(volume)} icon={<CircleDollarSign className="size-5" />} tone="green" /><StatCard label="Net Commission" value={formatDZD(commission)} icon={<BadgeCheck className="size-5" />} tone="green" /></div><div className="mt-7 grid gap-6 xl:grid-cols-[1.2fr_.8fr]"><section className="surface-card p-6"><h2 className="text-base font-bold">Payment volume by domain</h2><p className="mt-1 text-xs text-muted-foreground">Completed payments linked to each specialist domain</p><div className="mt-7 space-y-5">{domainData.map((item) => <div key={item.domain}><div className="mb-2 flex items-center justify-between text-xs"><span className="font-semibold">{item.domain}<span className="ml-2 font-normal text-muted-foreground">{item.orders} orders</span></span><span className="font-bold">{formatDZD(item.total)}</span></div><div className="h-2.5 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(3, (item.total / max) * 100)}%` }} /></div></div>)}</div></section><div className="space-y-6"><section className="surface-card p-6"><h2 className="text-base font-bold">Payment methods</h2><div className="mt-5 space-y-4">{methods.map((item, index) => <div key={item.method} className="flex items-center gap-3"><span className={`size-3 rounded-full ${index === 0 ? "bg-primary" : index === 1 ? "bg-chart-2" : "bg-chart-3"}`} /><span className="flex-1 text-sm text-muted-foreground">{item.method}</span><span className="text-sm font-bold">{volume ? Math.round((item.amount / volume) * 100) : 0}%</span></div>)}</div></section><section className="surface-card p-6"><h2 className="text-base font-bold">Marketplace quality</h2><div className="mt-5 space-y-4 text-sm"><QualityRow label="Verified translator share" value={`${Math.round((translators.filter((translator) => translator.verification === "Verified").length / translators.length) * 100)}%`} /><QualityRow label="Completed order share" value={`${Math.round((orders.filter((order) => order.status === "Completed").length / orders.length) * 100)}%`} /><QualityRow label="Orders with revisions" value={String(orders.filter((order) => order.revisions.length > 0).length)} /><QualityRow label="Open disputes" value={String(orders.filter((order) => order.status === "Disputed").length)} /></div></section></div></div></>;
}

function QualityRow({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between border-b pb-3 last:border-0"><span className="text-muted-foreground">{label}</span><span className="font-bold">{value}</span></div>;
}
