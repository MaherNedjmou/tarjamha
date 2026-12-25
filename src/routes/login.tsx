import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/auth";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: pageMeta("Log In", "Choose a Client, Translator or Admin demo role and explore your Tarjamha workspace.") }),
  component: () => <AuthPage mode="login" />,
});
