import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHero } from "@/components/site/PageHero";
import {
  ChecklistCard,
  DemoNotice,
  EmptyState,
  Section,
  SectionHeading,
  SourcePolicyBlock,
} from "@/components/site/primitives";
import { CATEGORY_PAGES, CITIES } from "@/lib/content";

const DESC =
  "Compare French student cities: indicative rent, monthly budget, housing pressure, student population and campus atmosphere.";

export const Route = createFileRoute("/city-guides")({
  head: () => ({
    meta: [
      { title: "City Guides | France Student Hub" },
      { name: "description", content: DESC },
      { property: "og:title", content: "City Guides | France Student Hub" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CityGuides,
});

const PRESSURE_STYLES: Record<string, string> = {
  "Very high": "bg-destructive/10 text-destructive",
  High: "bg-warning/15 text-warning-foreground",
  Moderate: "bg-success/15 text-success",
};

function CityGuides() {
  const [query, setQuery] = useState("");
  const data = CATEGORY_PAGES["city-guides"]!;

  const results = useMemo(
    () =>
      CITIES.filter((c) =>
        (c.name + c.region + c.note).toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [query],
  );

  return (
    <>
      <PageHero
        eyebrow={data.eyebrow}
        title={data.title}
        summary={data.summary}
        crumbs={[{ label: "City Guides" }]}
      >
        <DemoNotice>
          Rent and budget ranges are indicative demo figures used to demonstrate the comparison UI, not verified market
          data.
        </DemoNotice>
      </PageHero>

      <Section>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <SectionHeading eyebrow="Compare" title="French student cities" />
          <div className="relative w-full md:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a city"
              aria-label="Search a city"
              className="pl-10"
            />
          </div>
        </div>

        {results.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              title="No city matches that search"
              description="Try another name, or clear the search to compare all ten cities."
              action={
                <Button variant="outline" onClick={() => setQuery("")}>
                  Clear search
                </Button>
              }
            />
          </div>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((c) => (
              <Card key={c.name} className="card-hover h-full border-border bg-card shadow-card">
                <CardHeader className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-lg">{c.name}</CardTitle>
                    <Badge variant="secondary" className={PRESSURE_STYLES[c.housingPressure]}>
                      {c.housingPressure} demand
                    </Badge>
                  </div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">{c.region}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-relaxed text-muted-foreground">{c.note}</p>
                  <dl className="grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl bg-secondary/70 px-3 py-2">
                      <dt className="text-xs text-muted-foreground">Typical rent</dt>
                      <dd className="font-semibold">{c.rent}</dd>
                    </div>
                    <div className="rounded-xl bg-secondary/70 px-3 py-2">
                      <dt className="text-xs text-muted-foreground">Monthly budget</dt>
                      <dd className="font-semibold">{c.monthlyBudget}</dd>
                    </div>
                  </dl>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Users className="size-3.5" aria-hidden="true" />
                    {c.students} students
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </Section>

      <Section muted>
        <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
          <ChecklistCard title="Choosing your city" items={data.checklist} />
          <div className="space-y-4">
            {data.faqs.map((f) => (
              <div key={f.q} className="rounded-2xl border border-border bg-card p-5 shadow-card">
                <h3 className="text-base font-semibold">{f.q}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-10">
          <SourcePolicyBlock />
        </div>
      </Section>
    </>
  );
}
