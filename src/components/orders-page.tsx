import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { Plus, Search } from "lucide-react";
import { DashboardPageHeader } from "@/components/dashboard-layout";
import { EmptyState, OrderTable } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useApp } from "@/context/AppContext";

const statuses = ["Pending", "Accepted", "Awaiting Payment", "In Progress", "Submitted", "Under Review", "Revision Requested", "Awaiting Final Payment", "Completed", "Rejected", "Cancelled", "Disputed"];

export function OrdersPage({ requests = false }: { requests?: boolean }) {
  const { user, orders } = useApp();
  const search = useSearch({ from: "/dashboard/$section" });
  const navigate = useNavigate({ from: "/dashboard/$section" });
  const role = user?.role ?? "client";
  const own = orders.filter((order) => {
    if (role === "client" && order.clientId !== user?.id) return false;
    if (role === "translator" && order.translatorId !== user?.id) return false;
    if (requests && order.status !== "Pending") return false;
    if (search.q && !`${order.id} ${order.title}`.toLowerCase().includes(search.q.toLowerCase())) return false;
    if (search.status && order.status !== search.status) return false;
    return true;
  });
  const update = (next: { q?: string | undefined; status?: string | undefined }) => void navigate({ to: ".", search: (previous) => ({ ...previous, ...next }) });
  const clear = () => update({ q: "", status: undefined });
  return <><DashboardPageHeader title={requests ? "Available requests" : role === "admin" ? "Order management" : "My orders"} description={requests ? "Review new client requests and decide which projects to accept." : role === "admin" ? "Search, filter and inspect every translation order on the platform." : "Track every request, deadline, delivery and revision in one place."} action={role === "client" && !requests ? <Button asChild className="rounded-lg"><Link to="/dashboard/$section" params={{ section: "find" }}><Plus />New translation request</Link></Button> : undefined} /><div className="surface-card mb-5 flex flex-col gap-3 p-3 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={search.q ?? ""} onChange={(event) => update({ q: event.target.value })} placeholder="Search by order ID or project title…" className="h-10 rounded-lg border-0 bg-secondary pl-9 shadow-none" aria-label="Search orders" /></div>{!requests && <Select value={search.status ?? "all"} onValueChange={(value) => update({ status: value === "all" ? undefined : value })}><SelectTrigger className="h-10 rounded-lg sm:w-52"><SelectValue placeholder="All statuses" /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem>{statuses.map((status) => <SelectItem key={status} value={status}>{status}</SelectItem>)}</SelectContent></Select>}</div><div className="mb-4 flex items-center justify-between text-xs text-muted-foreground"><span>{own.length} order{own.length === 1 ? "" : "s"}</span>{(search.q || search.status) && <Button variant="ghost" size="sm" onClick={clear}>Clear filters</Button>}</div>{own.length ? <OrderTable orders={own} showParties={role === "admin"} profileSearch={{ ...(search.q === undefined ? {} : { q: search.q }), ...(search.status === undefined ? {} : { status: search.status }) }} /> : <EmptyState title={requests ? "No new requests right now" : "No orders match this view"} description={requests ? "New client requests addressed to you will appear here." : "Try a different search or status filter."} action={(search.q || search.status) ? <Button variant="outline" onClick={clear}>Clear filters</Button> : undefined} />}</>;
}
