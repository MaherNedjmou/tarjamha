import { createFileRoute } from "@tanstack/react-router";
import { HowItWorksPage } from "@/components/public-info";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({ meta: pageMeta("How It Works", "From choosing a translator to reviewing the final file, see how Tarjamha keeps every project clear.") }),
  component: HowItWorksPage,
});
