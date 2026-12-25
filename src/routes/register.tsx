import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { AuthPage } from "@/components/auth";
import { pageMeta } from "@/lib/seo";
import type { Role } from "@/types";

export const Route = createFileRoute("/register")({
  validateSearch: z.object({ role: z.string().optional() }),
  head: () => ({ meta: pageMeta("Create Your Account", "Join Tarjamha as a client, professional translator or demo administrator.") }),
  component: RegisterRoute,
});

function RegisterRoute() {
  const { role } = Route.useSearch();
  const initialRole: Role = role === "translator" || role === "admin" ? role : "client";
  return <AuthPage mode="register" initialRole={initialRole} />;
}
