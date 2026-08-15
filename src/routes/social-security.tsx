import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";
import { routeSeo } from "@/lib/seo";

export const Route = createFileRoute("/social-security")({
  head: () => routeSeo("/social-security"),
  component: Page,
});

function Page() {
  return <CategoryPage slug="social-security" />;
}
