import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/public-info";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: pageMeta("About Us", "Learn how Tarjamha makes professional translation more human, transparent and accountable.") }),
  component: AboutPage,
});
