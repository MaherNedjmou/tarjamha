import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/dashboard-layout";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: pageMeta("Dashboard", "Manage translation orders, documents, earnings and platform activity.") }),
  component: DashboardLayout,
});
