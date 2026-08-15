import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";
import { routeSeo } from "@/lib/seo";

export const Route = createFileRoute("/visa-renewal")({
  head: () => routeSeo("/visa-renewal"),
  component: Page,
});

function Page() {
  return <CategoryPage slug="visa-renewal" />;
}
