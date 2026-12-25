import { createFileRoute, Navigate } from "@tanstack/react-router";
import { z } from "zod";
import { TranslatorProfilePage } from "@/components/translator-profile";
import { useApp } from "@/context/AppContext";
import { pageMeta } from "@/lib/seo";

const searchSchema = z.object({
  from: z.enum(["overview", "users", "translators", "clients", "verifications", "orders", "payouts", "transactions", "disputes", "reports"]).optional(),
  q: z.string().optional(),
  status: z.string().optional(),
  orderId: z.string().optional(),
});

export const Route = createFileRoute("/dashboard/admin/translators/$translatorId")({
  validateSearch: searchSchema,
  head: () => ({ meta: pageMeta("Translator Profile", "Review translator credentials, language pairs, specializations, pricing and client feedback.") }),
  component: AdminTranslatorProfileRoute,
});

function AdminTranslatorProfileRoute() {
  const { translatorId } = Route.useParams();
  const search = Route.useSearch();
  const { user, hydrated } = useApp();
  if (!hydrated) return <p className="py-12 text-center text-sm text-muted-foreground">Loading your workspace…</p>;
  if (user?.role !== "admin") return <Navigate to="/dashboard" replace />;
  return <TranslatorProfilePage
    translatorId={translatorId}
    dashboardRole="admin"
    adminReturnSection={search.from ?? "translators"}
    adminReturnSearch={{ q: search.q, status: search.status }}
    adminOrderId={search.orderId}
  />;
}
