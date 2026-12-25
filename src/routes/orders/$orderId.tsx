import { createFileRoute } from "@tanstack/react-router";
import { OrderDetailsPage } from "@/components/order-details";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/orders/$orderId")({
  head: () => ({ meta: pageMeta("Order Details", "Review translation documents, quotation, progress, payment, revisions and delivery history.") }),
  component: OrderDetailsRoute,
});

function OrderDetailsRoute() {
  const { orderId } = Route.useParams();
  return <OrderDetailsPage orderId={orderId} />;
}
