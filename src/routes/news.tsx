import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHero } from "@/components/site/PageHero";
import { DemoNotice, EmptyState, Section, SourcePolicyBlock } from "@/components/site/primitives";
import { NEWS, type NewsCategory } from "@/lib/content";
import { cn } from "@/lib/utils";

const DESC =
  "A dated timeline of what changed for international students in France: immigration, visa, CAF, CROUS, universities, tuition, housing and jobs.";

export const Route = createFileRoute("/news")({
  head: () => ({
    meta: [
      { title: "Student News & Updates | France Student Hub" },
      { name: "description", content: DESC },
      { property: "og:title", content: "Student News & Updates | France Student Hub" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NewsPage,
});

const CATEGORIES: (NewsCategory | "All")[] = [
  "All",
  "Immigration",
  "Visa",
  "CAF",
  "CROUS",
  "Universities",
  "Tuition",
  "Housing",
  "Jobs",
];

const IMPACT_STYLES: Record<string, string> = {
  High: "border-destructive/40 bg-destructive/10 text-destructive",
  Medium: "border-warning/50 bg-warning/10 text-warning-foreground",
  Low: "border-border bg-secondary text-muted-foreground",
};

function NewsPage() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [query, setQuery] = useState("");

  const items = useMemo(
    () =>
      NEWS.filter(
        (n) =>
          (category === "All" || n.category === category) &&
          (n.title + n.summary + n.affected).toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [category, query],
  );

  return (
    <>
      <PageHero
        eyebrow="Updates"
        title="What changed?"
        summary="A running timeline of changes that affect international students, with impact level, who is affected and the official source."
        crumbs={[{ label: "Student News & Updates" }]}
      >
        <DemoNotice>
          All entries below are clearly-labelled sample/demo items created to demonstrate the timeline design. They are
          not real announcements.
        </DemoNotice>
      </PageHero>

      <Section>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter updates by category">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={cn(
                  "rounded-full border border-border px-3.5 py-1.5 text-sm font-medium transition-colors",
                  category === c ? "bg-brand-gradient text-brand-foreground" : "bg-card hover:bg-secondary",
                )}
              >
                {c}
              </button>
            ))}
          </div>
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search updates"
            aria-label="Search updates"
            className="lg:max-w-xs"
          />
        </div>

        {items.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              title="No updates match your filters"
              description="Try a different category or clear your search to see the full timeline."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setCategory("All");
                    setQuery("");
                  }}
                >
                  Reset filters
                </Button>
              }
            />
          </div>
        ) : (
          <ol className="mt-10 space-y-5 border-l border-border pl-6">
            {items.map((n) => (
              <li key={n.id} className="relative">
                <span className="absolute -left-[1.9rem] top-6 size-3 rounded-full bg-brand-gradient ring-4 ring-background" />
                <article className="card-hover rounded-2xl border border-border bg-card p-6 shadow-card">
                  <div className="flex flex-wrap items-center gap-2">
                    <time dateTime={n.isoDate} className="text-sm font-semibold">
                      {n.date}
                    </time>
                    <Badge variant="secondary" className="bg-brand-soft text-brand">
                      {n.category}
                    </Badge>
                    <span className={cn("rounded-full border px-2.5 py-0.5 text-xs font-medium", IMPACT_STYLES[n.impact])}>
                      {n.impact} impact
                    </span>
                    <Badge variant="outline" className="border-border text-xs">
                      Demo item
                    </Badge>
                  </div>
                  <h2 className="mt-3 text-lg font-semibold leading-snug">{n.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{n.summary}</p>
                  <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-secondary/70 px-4 py-3">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Who is affected</dt>
                      <dd className="mt-1 text-sm">{n.affected}</dd>
                    </div>
                    <div className="rounded-xl bg-secondary/70 px-4 py-3">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Official source</dt>
                      <dd className="mt-1 text-sm">
                        <a
                          href={n.sourceUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1.5 font-medium text-brand underline-offset-4 hover:underline"
                        >
                          {n.sourceLabel}
                          <ExternalLink className="size-3" aria-hidden="true" />
                        </a>
                      </dd>
                    </div>
                  </dl>
                </article>
              </li>
            ))}
          </ol>
        )}

        <div className="mt-12">
          <SourcePolicyBlock />
        </div>
      </Section>
    </>
  );
}
