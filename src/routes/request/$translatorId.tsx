import { createFileRoute } from "@tanstack/react-router";
import { RequestOrderPage } from "@/components/request-order";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/request/$translatorId")({
  head: () => ({ meta: pageMeta("Request a Translation", "Upload project documents, choose languages and domain, add instructions and request a professional quotation.") }),
  component: RequestOrderRoute,
});

function RequestOrderRoute() {
  const { translatorId } = Route.useParams();
  return <RequestOrderPage translatorId={translatorId} />;
}
