import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { TranslatorProfilePage } from "@/components/translator-profile";
import { pageMeta } from "@/lib/seo";

const searchSchema = z.object({
  orderId: z.string().optional(),
});

export const Route = createFileRoute("/dashboard/client/translators/$translatorId")({
  validateSearch: searchSchema,
  head: () => ({ meta: pageMeta("Translator Profile", "Review translator credentials, language pairs, specializations, pricing and client feedback.") }),
  component: ClientTranslatorProfileRoute,
});

function ClientTranslatorProfileRoute() {
  const { translatorId } = Route.useParams();
  const { orderId } = Route.useSearch();
  return <TranslatorProfilePage translatorId={translatorId} dashboardRole="client" backOrderId={orderId} />;
}
