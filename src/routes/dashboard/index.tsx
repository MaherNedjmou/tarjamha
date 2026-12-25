import { createFileRoute } from "@tanstack/react-router";
import { DashboardHome } from "@/components/dashboard-home";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({ meta: pageMeta("Workspace Overview", "Your Tarjamha orders, deadlines, recommendations and performance at a glance.") }),
  component: DashboardHome,
});
