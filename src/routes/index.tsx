import { createFileRoute } from "@tanstack/react-router";
import { LandingPage } from "@/components/landing";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => ({ meta: pageMeta("Professional Translation, Made Simple", "Connect with verified translators, manage your documents and get accurate translations with confidence.") }),
  component: LandingPage,
});
