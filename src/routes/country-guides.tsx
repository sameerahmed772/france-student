import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, ExternalLink, Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHero } from "@/components/site/PageHero";
import {
  VerifyNotice,
  EmptyState,
  LatestUpdates,
  RelatedGuides,
  Section,
  SectionHeading,
  SourcePolicyBlock,
} from "@/components/site/primitives";
import { COUNTRIES, getLatestUpdates, getRelatedGuides } from "@/lib/content";
import { getCountryGuide } from "@/lib/country-guides";
import { applyFigures, useSiteFigures } from "@/lib/site-settings";
import { cn } from "@/lib/utils";

const DESC =
  "Country-by-country playbooks to France: admissions, Campus France, visa, documents, financial proof, arrival and the first 30 days.";

export const Route = createFileRoute("/country-guides")({
  head: () => ({
    meta: [
      { title: "Country Guides | France Student Hub" },
      { name: "description", content: DESC },
      { property: "og:title", content: "Country Guides | France Student Hub" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CountryGuides,
});

const REGIONS = ["All", "Africa", "Asia", "Americas", "Europe"] as const;

function CountryGuides() {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<(typeof REGIONS)[number]>("All");
  const [selected, setSelected] = useState(COUNTRIES[0]!.slug);
  const { figures } = useSiteFigures();

  const results = useMemo(
    () =>
      COUNTRIES.filter(
        (c) =>
          (region === "All" || c.region === region) &&
          c.name.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [query, region],
  );

  const active = COUNTRIES.find((c) => c.slug === selected) ?? COUNTRIES[0]!;
  const guide = useMemo(() => getCountryGuide(active), [active]);

  return (
    <>
      <PageHero
        eyebrow="Country guides"
        title="Your route to France, written like a guide"
        summary="Requirements differ by nationality, so each country page reads like a step-by-step article: what to prepare, what to do next and which official source to check first."
        crumbs={[{ label: "Country Guides" }]}
      >
        <VerifyNotice />
      </PageHero>

      <Section>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a country"
              aria-label="Search a country"
              className="pl-10"
            />
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by region">
            {REGIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegion(r)}
                aria-pressed={region === r}
                className={cn(
                  "rounded-full border border-border px-4 py-1.5 text-sm font-medium transition-colors",
                  region === r ? "bg-brand-gradient text-brand-foreground" : "bg-card hover:bg-secondary",
                )}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {results.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              title="No country matches that search"
              description="Try another spelling, or clear the filters to see all 21 country guides and their step-by-step routes."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setQuery("");
                    setRegion("All");
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          </div>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((c) => (
              <Card key={c.slug} className="card-hover h-full border-border bg-card shadow-card">
                <CardHeader className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-3xl" aria-hidden="true">
                      {c.flag}
                    </span>
                    <Badge variant="secondary" className="bg-secondary">
                      {c.region}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{c.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-relaxed text-muted-foreground">{c.summary}</p>
                  <ul className="space-y-1 text-xs text-muted-foreground">
                    <li>• {c.campusFrance}</li>
                    <li>• {c.language}</li>
                    <li>• {c.students} in France</li>
                  </ul>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setSelected(c.slug);
                      document.getElementById("template")?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    Preview guide template
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </Section>

      <Section muted id="template">
        <SectionHeading
          eyebrow="Reusable template"
          title={`${active.flag} ${active.name} → France`}
          description={`Every country guide is generated from the same structure, then filled with content specific to ${active.name} — platforms, documents, funding and scholarships.`}
        />
        <p className="mt-4 max-w-3xl text-sm text-muted-foreground">{active.summary}</p>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {guide.map((s, i) => (
            <Card key={s.key} className="h-full border-border bg-card shadow-card">
              <CardHeader className="space-y-2">
                <span className="flex size-8 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand">
                  {i + 1}
                </span>
                <CardTitle className="text-base">{s.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-relaxed text-muted-foreground">{applyFigures(s.body, figures)}</p>
                {s.bullets.length > 0 && (
                  <ul className="space-y-1.5 text-sm text-muted-foreground">
                    {s.bullets.map((b) => (
                      <li key={b} className="flex gap-2">
                        <span aria-hidden="true" className="text-brand">
                          •
                        </span>
                        <span>{applyFigures(b, figures)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {s.links.length > 0 && (
                  <ul className="flex flex-wrap gap-2 pt-1">
                    {s.links.map((l) => (
                      <li key={l.url + l.label}>
                        <a
                          href={l.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={l.note}
                          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium transition-colors hover:bg-brand-soft hover:text-brand"
                        >
                          {l.label}
                          <ExternalLink className="size-3" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="mt-10">
          <SectionHeading
            eyebrow="Latest updates"
            title="Recent changes that can affect country routes"
            description="Calendar shifts, campus deadlines and visa process changes are easiest to catch when they are grouped together here."
          />
          <div className="mt-8">
            <LatestUpdates items={getLatestUpdates("country-guides")} />
          </div>
        </div>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div className="space-y-5">
            <SectionHeading eyebrow="Frequently asked" title="Questions people usually have before applying" />
            <Accordion type="single" collapsible className="rounded-2xl border border-border bg-card px-5">
              {[
                {
                  q: "Do I need Campus France for every country?",
                  a: "No. Some countries use Études en France, while others apply directly to institutions before the visa step.",
                },
                {
                  q: "Why do two students from the same country get different steps?",
                  a: "Programme level, language, institution type and whether the route is EEF or direct can change the path.",
                },
                {
                  q: "When should I start?",
                  a: "For most countries, the safest answer is 8 to 12 months before the intake so you can handle admissions, funding and the visa in order.",
                },
              ].map((item) => (
                <AccordionItem key={item.q} value={item.q}>
                  <AccordionTrigger className="text-left text-base font-semibold">{item.q}</AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
          <div className="space-y-5">
            <SectionHeading eyebrow="Keep going" title="Related guides" />
            <RelatedGuides links={getRelatedGuides("country-guides")} />
          </div>
        </div>
        <div className="mt-10">
          <SourcePolicyBlock />
        </div>
      </Section>
    </>
  );
}

