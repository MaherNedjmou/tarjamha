import { createFileRoute } from "@tanstack/react-router";
import { BecomeTranslatorPage } from "@/components/public-info";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/become-translator")({
  head: () => ({ meta: pageMeta("Become a Translator", "Build a verified professional profile, receive relevant requests and manage your translation business.") }),
  component: BecomeTranslatorPage,
});
