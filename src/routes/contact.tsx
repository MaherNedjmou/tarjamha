import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/components/contact";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: pageMeta(
      "Contact Us",
      "Contact Tarjamha about a customized translation service for your business, association or institution.",
    ),
  }),
  component: ContactPage,
});
