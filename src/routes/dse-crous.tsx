import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";
import { routeSeo } from "@/lib/seo";

export const Route = createFileRoute("/dse-crous")({
  head: () => routeSeo("/dse-crous"),
  component: Page,
});

function Page() {
  return <CategoryPage slug="dse-crous" />;
}
