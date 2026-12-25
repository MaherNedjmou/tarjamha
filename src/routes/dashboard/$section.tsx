import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { AdminPayoutsPage, AdminUsersPage, DisputeManagementPage, VerificationManagementPage } from "@/components/admin-panels";
import { DashboardPageHeader } from "@/components/dashboard-layout";
import { AdminTransactionsPage, ClientPaymentsPage, TranslatorEarningsPage } from "@/components/finances";
import { Marketplace } from "@/components/marketplace";
import { MessagesPage } from "@/components/messages";
import { OrdersPage } from "@/components/orders-page";
import { RequestOrderPage } from "@/components/request-order";
import { ClientProfilePanel, SettingsPanel, TranslatorProfilePanel, TranslatorVerificationPanel } from "@/components/account-panels";
import { ReportsPage } from "@/components/reports";
import { EmptyState } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/AppContext";
import { pageMeta } from "@/lib/seo";
import { CHAT_ENABLED } from "@/lib/features";

const searchSchema = z.object({
  q: z.string().optional(),
  status: z.string().optional(),
  domain: z.string().optional(),
  source: z.string().optional(),
  target: z.string().optional(),
  wilaya: z.string().optional(),
  type: z.string().optional(),
  rating: z.string().optional(),
  sort: z.string().optional(),
  order: z.string().optional(),
  conversation: z.string().optional(),
  translatorId: z.string().optional(),
});

export const Route = createFileRoute("/dashboard/$section")({
  validateSearch: searchSchema,
  head: () => ({ meta: pageMeta("Workspace", "Manage your Tarjamha profile, orders, finances and administration tools.") }),
  component: DashboardSectionRoute,
});

function DashboardSectionRoute() {
  const { section } = Route.useParams();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { user } = useApp();
  const role = user?.role ?? "client";

  if (section === "translation-request" && role === "client" && search.translatorId) {
    return <RequestOrderPage translatorId={search.translatorId} dashboardEmbedded />;
  }
  if (section === "find" && role === "client") return <Marketplace embedded filters={search} onChange={(next) => void navigate({ to: ".", search: (previous) => ({ ...previous, ...next }) })} />;
  if (section === "orders") return <OrdersPage />;
  if (section === "requests" && role === "translator") return <OrdersPage requests />;
  if (section === "messages" && CHAT_ENABLED) return <MessagesPage />;
  if (section === "messages") return <><DashboardPageHeader title="Messaging is temporarily unavailable" description="Messaging has been disabled for all workspaces." /><EmptyState title="Messages are turned off" description="Other dashboard features remain available from the sidebar." action={<Button asChild><Link to="/dashboard">Back to overview</Link></Button>} /></>;
  if (section === "payments" && role === "client") return <ClientPaymentsPage />;
  if (section === "earnings" && role === "translator") return <TranslatorEarningsPage />;
  if (section === "profile") return role === "translator" ? <TranslatorProfilePanel /> : <ClientProfilePanel />;
  if (section === "verification" && role === "translator") return <TranslatorVerificationPanel />;
  if (section === "settings") return <SettingsPanel />;
  if (role === "admin") {
    if (section === "users" || section === "translators" || section === "clients") return <AdminUsersPage view={section} />;
    if (section === "verifications") return <VerificationManagementPage />;
    if (section === "transactions") return <AdminTransactionsPage />;
    if (section === "payouts") return <AdminPayoutsPage />;
    if (section === "disputes") return <DisputeManagementPage />;
    if (section === "reports") return <ReportsPage />;
  }

  return <><DashboardPageHeader title="Section unavailable" description="This workspace section is not available for the current demo role." /><EmptyState title="Nothing to show here" description="Return to your overview or choose another section from the sidebar." action={<Button asChild><Link to="/dashboard">Back to overview</Link></Button>} /></>;
}
