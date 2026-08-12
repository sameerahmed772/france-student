import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CategoryPage } from "@/components/site/CategoryPage";
import { Section } from "@/components/site/primitives";
import { SERVICES } from "@/lib/content";

const DESC =
  "CROUS, Visale, DossierFacile, proof of address, attestation d'hébergement and domiciliation for international students in France.";

export const Route = createFileRoute("/housing")({
  head: () => ({
    meta: [
      { title: "Housing & Domiciliation | France Student Hub" },
      { name: "description", content: DESC },
      { property: "og:title", content: "Housing & Domiciliation | France Student Hub" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <CategoryPage slug="housing">
      <Section>
        <div className="rounded-3xl border border-border bg-panel-gradient p-8 shadow-card md:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold md:text-3xl">Find help near you</h2>
              <p className="text-base leading-relaxed text-muted-foreground">
                Associations and public services can review your rental file, provide an administrative address, or help
                in an emergency. Browse the directory by city and service type.
              </p>
              <Button asChild size="lg" className="bg-brand-gradient text-brand-foreground">
                <Link to="/help">
                  Open the service directory
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
            <ul className="grid gap-3">
              {SERVICES.filter((s) => s.type === "Domiciliation" || s.type === "Student support")
                .slice(0, 3)
                .map((s) => (
                  <li key={s.id} className="rounded-2xl border border-border bg-card p-4">
                    <p className="text-sm font-semibold">{s.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{s.description}</p>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="size-3.5" aria-hidden="true" />
                      {s.city} · {s.cost}
                    </p>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </Section>
    </CategoryPage>
  );
}
