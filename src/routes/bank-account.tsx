import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";
import { routeSeo } from "@/lib/seo";

export const Route = createFileRoute("/bank-account")({
  head: () => routeSeo("/bank-account"),
  component: Page,
});

function Page() {
  return <CategoryPage slug="bank-account" />;
}
