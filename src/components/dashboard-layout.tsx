import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import {
  BadgeCheck,
  Bell,
  BriefcaseBusiness,
  ChevronDown,
  CircleDollarSign,
  ClipboardList,
  FileCheck2,
  FileText,
  Flag,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Search,
  Settings,
  ShieldCheck,
  UserRound,
  Users,
  WalletCards,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useApp } from "@/context/AppContext";
import { cn } from "@/lib/utils";
import { CHAT_ENABLED } from "@/lib/features";
import type { Role, User } from "@/types";

interface NavItem { label: string; section: string; icon: LucideIcon }
const navigation: Record<Role, NavItem[]> = {
  client: [
    { label: "Overview", section: "", icon: LayoutDashboard },
    { label: "Find Translators", section: "find", icon: Search },
    { label: "My Orders", section: "orders", icon: ClipboardList },
    ...(CHAT_ENABLED ? [{ label: "Messages", section: "messages", icon: MessageSquareText }] : []),
    { label: "Payments", section: "payments", icon: WalletCards },
    { label: "Profile", section: "profile", icon: UserRound },
    { label: "Settings", section: "settings", icon: Settings },
  ],
  translator: [
    { label: "Overview", section: "", icon: LayoutDashboard },
    { label: "My Orders", section: "orders", icon: ClipboardList },
    { label: "Available Requests", section: "requests", icon: FileText },
    ...(CHAT_ENABLED ? [{ label: "Messages", section: "messages", icon: MessageSquareText }] : []),
    { label: "My Earnings", section: "earnings", icon: CircleDollarSign },
    { label: "My Profile", section: "profile", icon: UserRound },
    { label: "Verification", section: "verification", icon: BadgeCheck },
    { label: "Settings", section: "settings", icon: Settings },
  ],
  admin: [
    { label: "Overview", section: "", icon: LayoutDashboard },
    { label: "Users", section: "users", icon: Users },
    { label: "Translators", section: "translators", icon: BriefcaseBusiness },
    { label: "Verification Requests", section: "verifications", icon: BadgeCheck },
    { label: "Clients", section: "clients", icon: UserRound },
    { label: "Orders", section: "orders", icon: ClipboardList },
    { label: "Transactions", section: "transactions", icon: WalletCards },
    { label: "Payout Requests", section: "payouts", icon: CircleDollarSign },
    { label: "Disputes", section: "disputes", icon: Flag },
    { label: "Reports", section: "reports", icon: FileCheck2 },
    { label: "Settings", section: "settings", icon: Settings },
  ],
};

export function DashboardLayout() {
  const { user, hydrated, login, logout, conversations } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const activeUser: User = user ?? { id: "c1", name: "Amine Benali", email: "client@tarjamha.dz", role: "client" };
  const pathSegments = location.pathname.split("/").filter(Boolean);
  const routeSection = pathSegments[1] ?? "";
  const section = routeSection === "client" || routeSection === "translation-request" ? "find" : routeSection === "admin" ? "translators" : routeSection;
  const pageTitle = routeSection === "translation-request" ? "Request Translation" : undefined;
  const items = navigation[activeUser.role];
  const activeItem = items.find((item) => item.section === section);
  const unread = CHAT_ENABLED ? conversations.filter((conversation) => activeUser.role === "admin" || conversation.clientId === activeUser.id || conversation.translatorId === activeUser.id).reduce((total, conversation) => total + conversation.messages.filter((message) => message.senderId !== activeUser.id && !message.readBy.includes(activeUser.id)).length, 0) : 0;

  useEffect(() => {
    if (hydrated && !user) login("client");
  }, [hydrated, user, login]);

  const doLogout = () => {
    logout();
    toast.success("You have been logged out");
    void navigate({ to: "/login" });
  };
  const search = (event: FormEvent) => {
    event.preventDefault();
    void navigate({
      to: "/dashboard/$section",
      params: { section: activeUser.role === "admin" ? "translators" : "find" },
      search: { q: query },
    });
  };

  return <div className="min-h-screen bg-secondary/35">
    {mobileOpen && <button className="fixed inset-0 z-40 bg-foreground/30 lg:hidden" aria-label="Close menu overlay" onClick={() => setMobileOpen(false)} />}
    <aside className={cn("fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r bg-sidebar transition-transform lg:translate-x-0", mobileOpen ? "translate-x-0" : "-translate-x-full")}>
      <div className="flex h-[4.5rem] items-center justify-between border-b px-5"><Logo /><Button variant="ghost" size="icon-sm" className="lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close sidebar"><X /></Button></div>
      <div className="px-5 pb-2 pt-5"><span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">{activeUser.role === "admin" && <ShieldCheck className="size-3" />}{activeUser.role} workspace</span></div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Dashboard navigation">{items.map((item) => { const Icon = item.icon; const active = item.section === section; return item.section ? <Link key={item.section} to="/dashboard/$section" params={{ section: item.section }} onClick={() => setMobileOpen(false)} className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-muted-foreground transition hover:bg-sidebar-accent hover:text-sidebar-accent-foreground", active && "bg-sidebar-accent font-semibold text-sidebar-accent-foreground")}><Icon className="size-[18px]" />{item.label}{item.section === "messages" && unread > 0 && <span className="ml-auto flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">{unread}</span>}</Link> : <Link key="overview" to="/dashboard" onClick={() => setMobileOpen(false)} className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-muted-foreground transition hover:bg-sidebar-accent hover:text-sidebar-accent-foreground", active && "bg-sidebar-accent font-semibold text-sidebar-accent-foreground")}><Icon className="size-[18px]" />{item.label}</Link>; })}</nav>
      <div className="border-t p-3"><button onClick={doLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"><LogOut className="size-[18px]" />Log out</button><div className="mt-3 rounded-xl bg-primary-soft/60 p-3"><p className="text-xs font-semibold text-primary">Frontend prototype</p><p className="mt-1 text-[10px] leading-4 text-muted-foreground">Changes are saved locally in this browser.</p></div></div>
    </aside>
    <div className="lg:pl-64">
      <header className="sticky top-0 z-30 flex h-[4.5rem] items-center gap-3 border-b bg-background/95 px-4 backdrop-blur-md sm:px-6 lg:px-8"><Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open dashboard menu"><Menu /></Button><div className="hidden min-w-0 md:block"><p className="truncate text-sm font-bold">{pageTitle ?? activeItem?.label ?? "Dashboard"}</p><p className="mt-0.5 text-[11px] text-muted-foreground">Tarjamha / {activeUser.role}</p></div><form onSubmit={search} className="relative ml-auto hidden w-full max-w-sm sm:block"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search translators…" className="h-9 rounded-lg border-0 bg-secondary pl-9 text-xs shadow-none" aria-label="Search translators from dashboard" /></form>{CHAT_ENABLED && <Button asChild variant="ghost" size="icon" className="relative ml-auto sm:ml-0" aria-label={`Messages, ${unread} unread`}><Link to="/dashboard/$section" params={{ section: "messages" }}><Bell /><span className="sr-only">Messages</span>{unread > 0 && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-destructive ring-2 ring-background" />}</Link></Button>}<DropdownMenu><DropdownMenuTrigger asChild><button className="flex items-center gap-2 rounded-lg p-1.5 text-left hover:bg-secondary"><span className="flex size-8 items-center justify-center rounded-lg bg-primary-soft text-xs font-bold text-primary">{activeUser.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span><span className="hidden max-w-32 xl:block"><span className="block truncate text-xs font-semibold">{activeUser.name}</span><span className="mt-0.5 block truncate text-[10px] capitalize text-muted-foreground">{activeUser.role}</span></span><ChevronDown className="hidden size-3.5 text-muted-foreground sm:block" /></button></DropdownMenuTrigger><DropdownMenuContent align="end" className="w-56"><DropdownMenuLabel><p className="truncate text-xs">{activeUser.email}</p></DropdownMenuLabel><DropdownMenuSeparator /><DropdownMenuItem asChild><Link to="/">View public website</Link></DropdownMenuItem><DropdownMenuItem asChild><Link to="/dashboard/$section" params={{ section: "settings" }}>Account settings</Link></DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem onClick={doLogout} className="text-destructive"><LogOut />Log out</DropdownMenuItem></DropdownMenuContent></DropdownMenu></header>
      <main className="mx-auto w-full max-w-[96rem] p-4 sm:p-6 lg:p-8"><Outlet /></main>
    </div>
  </div>;
}

export function DashboardPageHeader({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h1 className="font-display text-2xl font-extrabold sm:text-[1.75rem]">{title}</h1><p className="mt-1.5 text-sm text-muted-foreground">{description}</p></div>{action && <div className="shrink-0">{action}</div>}</div>;
}
