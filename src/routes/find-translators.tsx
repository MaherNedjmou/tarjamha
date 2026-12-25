import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Marketplace } from "@/components/marketplace";
import { PublicLayout } from "@/components/public-layout";
import { pageMeta } from "@/lib/seo";

const searchSchema = z.object({
  q: z.string().optional(),
  domain: z.string().optional(),
  source: z.string().optional(),
  target: z.string().optional(),
  wilaya: z.string().optional(),
  type: z.string().optional(),
  rating: z.string().optional(),
  sort: z.string().optional(),
});

export const Route = createFileRoute("/find-translators")({
  validateSearch: searchSchema,
  head: () => ({ meta: pageMeta("Find Professional Translators", "Search verified translators by language, specialty, Algerian location, rating and price.") }),
  component: FindTranslatorsRoute,
});

function FindTranslatorsRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return <PublicLayout><Marketplace filters={search} onChange={(next) => void navigate({ to: ".", search: (previous) => ({ ...previous, ...next }) })} /></PublicLayout>;
}
