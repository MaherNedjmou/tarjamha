import { createFileRoute } from "@tanstack/react-router";
import { CheckoutPage } from "@/components/checkout";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/checkout/$orderId")({
  head: () => ({ meta: pageMeta("Simulated Checkout", "Review a translation quotation and simulate a CIB, Edahabia or bank transfer payment.") }),
  component: CheckoutRoute,
});

function CheckoutRoute() {
  const { orderId } = Route.useParams();
  return <CheckoutPage orderId={orderId} />;
}
