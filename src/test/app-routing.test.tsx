import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it.each([
    ["/dashboard/translation-request", "/dashboard/$section"],
    ["/dashboard/client/translators/t1", "/dashboard/client/translators/$translatorId"],
    ["/dashboard/client/translators/t1?orderId=TR-2401", "/dashboard/client/translators/$translatorId"],
    ["/dashboard/admin/translators/t1", "/dashboard/admin/translators/$translatorId"],
    ["/dashboard/admin/translators/t1?from=orders&q=contract&status=In+Progress", "/dashboard/admin/translators/$translatorId"],
    ["/dashboard/admin/translators/t1?from=overview", "/dashboard/admin/translators/$translatorId"],
    ["/dashboard/admin/translators/t1?from=orders&orderId=TR-2401", "/dashboard/admin/translators/$translatorId"],
    ["/dashboard/admin/translators/t1?from=verifications", "/dashboard/admin/translators/$translatorId"],
    ["/dashboard/admin/translators/t1?from=payouts", "/dashboard/admin/translators/$translatorId"],
    ["/translators/t1", "/translators/$translatorId"],
  ])("matches the expected profile route for %s", (path, routeId) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes(path);

    expect(matches.at(-1)?.routeId).toBe(routeId);
  });

  it("nests Admin translator profiles under the dashboard layout for direct loads", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes("/dashboard/admin/translators/t1?from=orders&orderId=TR-2401");

    expect(matches.some((match) => match.routeId === "/dashboard")).toBe(true);
    expect(matches.at(-1)?.routeId).toBe("/dashboard/admin/translators/$translatorId");
  });
});
