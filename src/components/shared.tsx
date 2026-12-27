import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, CheckCircle2, FileText, MapPin, Search, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useApp } from "@/context/AppContext";
import { cn } from "@/lib/utils";
import { formatDZD } from "@/lib/order-utils";
import type { Order, OrderStatus, Translator } from "@/types";

const statusStyles: Record<OrderStatus, string> = {
  Pending: "bg-warning-soft text-warning-foreground border-warning/15",
  Accepted: "bg-info-soft text-primary border-primary/15",
  Rejected: "bg-destructive/10 text-destructive border-destructive/15",
  "Awaiting Payment": "bg-violet-soft text-violet border-violet/15",
  Paid: "bg-primary-soft text-primary border-primary/15",
  "In Progress": "bg-primary-soft text-primary border-primary/15",
  Submitted: "bg-success-soft text-success-foreground border-success/15",
  "Under Review": "bg-info-soft text-primary border-primary/15",
  "Revision Requested": "bg-warning-soft text-warning-foreground border-warning/15",
  Completed: "bg-success-soft text-success-foreground border-success/15",
  Cancelled: "bg-muted text-muted-foreground border-border",
  Disputed: "bg-destructive/10 text-destructive border-destructive/15",
};

export function StatusBadge({ status, className }: { status: OrderStatus | string; className?: string }) {
  const style = statusStyles[status as OrderStatus] ?? "bg-muted text-muted-foreground border-border";
  return <span className={cn("inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold", style, className)}>{status}</span>;
}

export function VerifiedBadge({ label = "Verified" }: { label?: string }) {
  return <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary"><BadgeCheck className="size-4 fill-primary-soft" />{label}</span>;
}

export function TranslatorAvatar({ translator, size = "md", eager = false }: { translator: Translator; size?: "sm" | "md" | "lg" | "xl"; eager?: boolean }) {
  const sizes = { sm: "size-9", md: "size-12", lg: "size-16", xl: "size-28" };
  return (
    <img
      src={translator.avatar}
      alt={`${translator.name}, professional translator`}
      className={cn("shrink-0 rounded-full border-2 border-background object-cover shadow-sm", sizes[size])}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
    />
  );
}

export function Rating({ value, count, compact = false }: { value: number; count?: number; compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm">
      <Star className="size-4 fill-warning text-warning" />
      <span className="font-bold text-foreground">{value.toFixed(1)}</span>
      {count !== undefined && <span className={cn("text-muted-foreground", compact && "text-xs")}>({count})</span>}
    </span>
  );
}

export function StatCard({ label, value, icon, detail, tone = "blue" }: { label: string; value: string | number; icon: ReactNode; detail?: string; tone?: "blue" | "green" | "amber" | "violet" }) {
  const tones = {
    blue: "bg-primary-soft text-primary",
    green: "bg-success-soft text-success-foreground",
    amber: "bg-warning-soft text-warning-foreground",
    violet: "bg-violet-soft text-violet",
  };
  return (
    <div className="surface-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground">{value}</p>
        </div>
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", tones[tone])}>{icon}</span>
      </div>
      {detail && <p className="mt-3 text-xs text-muted-foreground">{detail}</p>}
    </div>
  );
}

export function SectionHeading({ eyebrow, title, description, align = "left" }: { eyebrow?: string; title: string; description?: string; align?: "left" | "center" }) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      {eyebrow && <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>}
      <h2 className="font-display text-3xl font-extrabold leading-tight text-foreground sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 text-base leading-7 text-muted-foreground">{description}</p>}
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="surface-card flex flex-col items-center px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary"><Search className="size-5" /></span>
      <h3 className="mt-4 text-base font-bold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ConfirmAction({ trigger, title, description, onConfirm, destructive = false }: { trigger: ReactNode; title: string; description: string; onConfirm: () => void; destructive?: boolean }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} className={destructive ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : ""}>{title}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function OrderProgress({ order }: { order: Order }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs"><span className="font-medium text-muted-foreground">Progress</span><span className="font-bold text-foreground">{order.progress}%</span></div>
      <Progress value={order.progress} className="h-2 bg-secondary [&>div]:bg-primary" />
    </div>
  );
}

export type AdminProfileOrigin = "overview" | "users" | "translators" | "clients" | "verifications" | "orders" | "payouts" | "transactions" | "disputes" | "reports";

export function AdminTranslatorProfileLink({ translatorId, from, q, status, orderId, children, className }: { translatorId: string; from: AdminProfileOrigin; q?: string | undefined; status?: string | undefined; orderId?: string | undefined; children: ReactNode; className?: string }) {
  return <Link
    to="/dashboard/admin/translators/$translatorId"
    params={{ translatorId }}
    search={{ from, q, status, orderId }}
    className={className}
  >{children}</Link>;
}

export function TranslatorCard({ translator, showProfileButton = true, profileRoute = "public" }: { translator: Translator; showProfileButton?: boolean; profileRoute?: "public" | "client" | "admin" }) {
  return (
    <article className="surface-card group flex h-full flex-col p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex items-start gap-4">
        <TranslatorAvatar translator={translator} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="truncate text-base font-bold text-foreground">{translator.name}</h3>
            {translator.verification === "Verified" && <BadgeCheck className="size-4 shrink-0 fill-primary text-primary-foreground" aria-label="Verified translator" />}
          </div>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">{translator.type}</p>
          <div className="mt-2"><Rating value={translator.rating} compact /></div>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {translator.domains.slice(0, 3).map((domain) => <span key={domain} className="rounded-md bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">{domain}</span>)}
      </div>
      <div className="mt-4 space-y-2 text-sm text-muted-foreground">
        <p className="flex items-center gap-2"><span className="font-medium text-foreground">{translator.languages.map((pair) => `${pair.source} → ${pair.target}`).join(" · ")}</span></p>
        <p className="flex items-center gap-2"><MapPin className="size-4 shrink-0" />{translator.city}, {translator.wilaya}<span className="ml-auto text-xs">{translator.completedOrders} orders</span></p>
      </div>
      <div className="mt-5 flex items-end justify-between gap-3 border-t pt-4">
        <div><span className="block text-xs text-muted-foreground">Starting from</span><span className="font-display text-lg font-extrabold text-foreground">{formatDZD(translator.startingPrice)}<span className="font-sans text-xs font-normal text-muted-foreground"> / page</span></span></div>
        {showProfileButton && <Button asChild size="sm" className="rounded-lg">{profileRoute === "client" ? <Link to="/dashboard/client/translators/$translatorId" params={{ translatorId: translator.id }}>View profile<ArrowRight /></Link> : profileRoute === "admin" ? <AdminTranslatorProfileLink translatorId={translator.id} from="translators">View profile<ArrowRight /></AdminTranslatorProfileLink> : <Link to="/translators/$translatorId" params={{ translatorId: translator.id }}>View profile<ArrowRight /></Link>}</Button>}
      </div>
    </article>
  );
}

export function OrderTable({ orders, showParties = false, profileSearch, profileFrom = "orders" }: { orders: Order[]; showParties?: boolean; profileSearch?: { q?: string; status?: string }; profileFrom?: AdminProfileOrigin }) {
  const { translators, clients } = useApp();
  if (!orders.length) return <EmptyState title="No orders found" description="Orders matching this view will appear here." />;
  return (
    <div className="surface-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b bg-secondary/60 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <tr><th className="px-5 py-3.5">Order</th>{showParties && <th className="px-5 py-3.5">Parties</th>}<th className="px-5 py-3.5">Languages</th><th className="px-5 py-3.5">Deadline</th><th className="px-5 py-3.5">Amount</th><th className="px-5 py-3.5">Status</th><th className="px-5 py-3.5"><span className="sr-only">Open</span></th></tr>
          </thead>
          <tbody className="divide-y">
            {orders.map((order) => {
              const translator = translators.find((item) => item.id === order.translatorId);
              const client = clients.find((item) => item.id === order.clientId);
              return (
                <tr key={order.id} className="transition-colors hover:bg-secondary/40">
                  <td className="px-5 py-4"><Link to="/orders/$orderId" params={{ orderId: order.id }} className="font-semibold text-foreground hover:text-primary">{order.id}</Link><p className="mt-1 max-w-52 truncate text-xs text-muted-foreground">{order.title}</p></td>
                  {showParties && <td className="px-5 py-4 text-xs"><p className="font-medium text-foreground">{client?.name ?? "Unknown client"}</p><p className="mt-1 text-muted-foreground">{translator ? <AdminTranslatorProfileLink translatorId={translator.id} from={profileFrom} q={profileSearch?.q} status={profileSearch?.status}>{translator.name}</AdminTranslatorProfileLink> : "Unknown translator"}</p></td>}
                  <td className="px-5 py-4 text-xs text-muted-foreground">{order.sourceLanguage} → {order.targetLanguage}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-foreground">{order.deadline}</td>
                  <td className="whitespace-nowrap px-5 py-4 font-semibold">{order.price ? formatDZD(order.price) : "Awaiting quote"}</td>
                  <td className="px-5 py-4"><StatusBadge status={order.status} /></td>
                  <td className="px-5 py-4"><Button asChild variant="ghost" size="icon-sm" aria-label={`Open ${order.id}`}><Link to="/orders/$orderId" params={{ orderId: order.id }}><ArrowRight /></Link></Button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function DocumentRow({ name, size, action }: { name: string; size?: string; action?: ReactNode }) {
  const [downloaded, setDownloaded] = useState(false);
  return (
    <div className="flex items-center gap-3 rounded-xl border bg-background p-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary"><FileText className="size-4" /></span>
      <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{name}</p>{size && <p className="mt-0.5 text-xs text-muted-foreground">{size}{downloaded ? " · Downloaded" : ""}</p>}</div>
      {action ?? (downloaded ? <CheckCircle2 className="size-4 text-success" /> : null)}
    </div>
  );
}
