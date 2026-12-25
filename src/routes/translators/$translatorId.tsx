import { createFileRoute, Navigate } from "@tanstack/react-router";
import { TranslatorProfilePage } from "@/components/translator-profile";
import { useApp } from "@/context/AppContext";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/translators/$translatorId")({
  head: () => ({ meta: pageMeta("Translator Profile", "Review translator credentials, language pairs, specializations, pricing and client feedback.") }),
  component: TranslatorProfileRoute,
});

function TranslatorProfileRoute() {
  const { translatorId } = Route.useParams();
  const { user, hydrated } = useApp();
  if (!hydrated) return <p className="py-12 text-center text-sm text-muted-foreground">Loading your workspace…</p>;
  if (user?.role === "admin") {
    return <Navigate to="/dashboard/admin/translators/$translatorId" params={{ translatorId }} search={{ from: "translators" }} replace />;
  }
  return <TranslatorProfilePage translatorId={translatorId} />;
}
