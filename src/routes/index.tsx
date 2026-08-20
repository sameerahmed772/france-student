import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Calculator,
  CalendarClock,
  Compass,
  FileCheck,
  GraduationCap,
  Home,
  Route as RouteIcon,
  Search,
  Sparkles,
  Stamp,
  ShieldCheck,
  Stars,
  Landmark,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { absoluteUrl } from "@/lib/deployment";
import { NewsletterForm } from "@/components/site/Footer";
import { ReviewGrid, ReviewsSummary } from "@/components/site/Reviews";
import { SearchDialog } from "@/components/site/SearchDialog";
import { RoadmapDialog } from "@/components/tools/RoadmapDialog";
import { VerifyNotice, Eyebrow, Section, SectionHeading } from "@/components/site/primitives";
import {
  COUNTRIES,
  JOURNEYS,
  NEWS,
  POPULAR_COUNTRIES,
  POPULAR_GUIDES,
  ROADMAP_PHASES,
  TRUSTED_SOURCES,
} from "@/lib/content";

const DESC =
  "Planning to study in France? Find clear help with visas, housing, budgets, paperwork and the next steps after you arrive.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Study in France: Visa, Housing & Tools | France Student Hub" },
      { name: "description", content: DESC },
      {
        property: "og:title",
        content: "Study in France: Visa, Housing & Tools | France Student Hub",
      },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absoluteUrl("/") },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/") }],
  }),
  component: Index,
});

const JOURNEY_ICONS = {
  "graduation-cap": GraduationCap,
  stamp: Stamp,
  home: Home,
  compass: Compass,
} as const;

function Index() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("");
  const navigate = useNavigate();

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-hero-gradient">
        <div
          className="pointer-events-none absolute inset-0 surface-grid opacity-35"
          aria-hidden="true"
        />
        <div className="container-page relative grid gap-12 py-16 md:py-28 lg:grid-cols-[minmax(0,1.05fr)_minmax(20rem,0.75fr)] lg:items-center">
          <div className="max-w-3xl space-y-6 animate-enter">
            <Eyebrow>France for international students</Eyebrow>
            <h1 className="text-balance text-4xl font-semibold leading-[1.05] md:text-6xl">
              A clearer way to{" "}
              <span className="text-gradient-brand">study, live, work and settle</span> in France.
            </h1>
            <p className="text-pretty text-lg leading-relaxed text-muted-foreground md:text-xl">
              Clear guidance for visas, housing, money, health and paperwork, with sources to check
              and tools that help you make a plan.
            </p>

            <form
              className="flex flex-col gap-3 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                setSearchOpen(true);
              }}
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="What do you need help with?"
                  aria-label="What do you need help with?"
                  className="h-14 rounded-full border-border bg-card pl-12 text-base shadow-card"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="h-14 rounded-full bg-brand-gradient px-8 text-brand-foreground"
              >
                Search
              </Button>
            </form>

            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>Popular:</span>
              {["VLS-TS validation", "Visale guarantor", "Social security", "CAF housing aid"].map(
                (t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium transition-colors hover:border-brand/40 hover:text-foreground"
                  >
                    {t}
                  </button>
                ),
              )}
            </div>

            <div className="grid gap-3 pt-2 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, label: "Moderated marketplace", value: "Admin reviewed" },
                { icon: Stars, label: "High-trust guidance", value: "Official sources" },
                { icon: Landmark, label: "Local student help", value: "France-focused" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-border bg-card/80 p-4 shadow-card"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                      <item.icon className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{item.value}</p>
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative hidden lg:block animate-enter [animation-delay:120ms]">
            <div
              className="absolute -inset-6 rounded-[2rem] bg-brand/10 blur-3xl"
              aria-hidden="true"
            />
            <Card className="relative overflow-hidden rounded-[2rem] border-brand/20 bg-card/90 shadow-lift backdrop-blur">
              <CardHeader className="border-b border-border/70 bg-gradient-to-br from-brand/10 via-card to-card pb-5">
                <div className="flex items-center justify-between">
                  <Badge className="bg-brand-soft text-brand">Your France plan</Badge>
                  <Sparkles className="size-5 text-brand" aria-hidden="true" />
                </div>
                <CardTitle className="mt-5 text-2xl">Make the next step feel obvious.</CardTitle>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  A practical path from first search to settled-in student life.
                </p>
              </CardHeader>
              <CardContent className="space-y-3 p-5">
                {["Choose your route", "Build your checklist", "Find trusted support"].map(
                  (item, index) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 rounded-2xl border border-border bg-background/70 p-3"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-brand-foreground">
                        {index + 1}
                      </span>
                      <span className="text-sm font-semibold">{item}</span>
                      <ArrowRight
                        className="ml-auto size-4 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </div>
                  ),
                )}
                <Button asChild className="mt-2 w-full bg-brand-gradient text-brand-foreground">
                  <Link to="/planner">
                    Open my planner <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Section>
        <SectionHeading
          eyebrow="Marketplace"
          title="Accommodation and buy/sell"
          description="Browse public listings first, then create an account if you want to post or chat. Admin approval is required before a listing goes live."
          action={
            <Button asChild variant="outline">
              <Link to="/marketplace">
                Open marketplace
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          }
        />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <Card className="border-border bg-card shadow-card">
            <CardHeader>
              <CardTitle className="text-lg">Find housing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p>
                Student rentals, room shares and accommodation offers, with CAF, Visale and domicile
                details.
              </p>
              <Button asChild variant="outline" className="w-full">
                <Link to="/find-accommodation">Browse accommodation</Link>
              </Button>
            </CardContent>
          </Card>
          <Card className="border-border bg-card shadow-card">
            <CardHeader>
              <CardTitle className="text-lg">Buy and sell</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p>
                Furniture, phones, bikes and student essentials. Users must be verified by admin
                first.
              </p>
              <Button asChild variant="outline" className="w-full">
                <Link to="/marketplace">Post or search listings</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </Section>

      {/* Journeys */}
      <Section>
        <SectionHeading
          eyebrow="Start here"
          title="Where are you in your France journey?"
          description="Four entry points, each leading to a curated path of guides, checklists and tools."
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {JOURNEYS.map((j) => {
            const Icon = JOURNEY_ICONS[j.icon];
            return (
              <Link key={j.to} to={j.to} className="group">
                <Card className="card-hover h-full border-border bg-card shadow-card">
                  <CardHeader className="space-y-3">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <CardTitle className="text-lg leading-snug">{j.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground">{j.description}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                      Explore
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </Section>

      {/* Country selector */}
      <Section muted>
        <SectionHeading
          eyebrow="Popular routes"
          title="Coming to France from the countries we see most"
          description="A shorter list for the homepage so people can scan quickly. The full directory still has all 21 country guides, each with the same step-by-step structure."
          action={
            <Button asChild variant="outline">
              <Link to="/country-guides">
                All country guides
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          }
        />
        <div className="mt-8 flex flex-wrap gap-2">
          {POPULAR_COUNTRIES.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => {
                setCountry(c.name);
                void navigate({ to: "/country-guides" });
              }}
              aria-pressed={country === c.name}
              className="card-hover inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium shadow-card"
            >
              <span aria-hidden="true">{c.flag}</span>
              {c.name}
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Need a different route? Search the full country guide index for your exact case.
        </p>
      </Section>

      {/* Popular guides */}
      <Section>
        <SectionHeading eyebrow="Most read" title="Popular guides" />
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {POPULAR_GUIDES.map((g) => (
            <Link key={g.title} to={g.to}>
              <Card className="card-hover h-full border-border bg-card shadow-card">
                <CardHeader className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-brand-soft text-brand">
                      {g.category}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{g.read} read</span>
                  </div>
                  <CardTitle className="text-lg leading-snug">{g.title}</CardTitle>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </Section>

      {/* Latest changes */}
      <Section muted>
        <SectionHeading
          eyebrow="What changed"
          title="Latest rule changes & updates"
          description="A timeline of tracked updates, with impact level, who is affected and an official source."
          action={
            <Button asChild variant="outline">
              <Link to="/news">
                All updates
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          }
        />
        <ul className="mt-10 space-y-4">
          {NEWS.slice(0, 4).map((n) => (
            <li key={n.id} className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <time dateTime={n.isoDate} className="font-medium text-foreground">
                  {n.date}
                </time>
                <Badge variant="secondary" className="bg-brand-soft text-brand">
                  {n.category}
                </Badge>
                <span
                  className={
                    "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold " +
                    (n.impact === "High"
                      ? "border-destructive/60 text-destructive-foreground bg-destructive/90"
                      : n.impact === "Medium"
                        ? "border-warning/70 text-warning-foreground bg-warning/30"
                        : "border-border text-foreground")
                  }
                >
                  {n.impact} impact
                </span>
              </div>
              <h3 className="mt-2 text-base font-semibold">{n.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{n.summary}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* Roadmap */}
      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:items-start">
          <div className="space-y-5">
            <Eyebrow>The plan</Eyebrow>
            <h2 className="text-3xl font-semibold leading-tight md:text-4xl">
              Your France Student Roadmap
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              Six phases from first application to renewal. Answer six questions and we turn this
              into a personalised action plan, saved on your device.
            </p>
            <RoadmapDialog>
              <Button size="lg" className="bg-brand-gradient text-brand-foreground">
                <Sparkles className="size-4" aria-hidden="true" />
                Build my roadmap
              </Button>
            </RoadmapDialog>
            <Button asChild size="lg" variant="outline" className="ml-2">
              <Link to="/planner">Open command center</Link>
            </Button>
          </div>
          <ol className="relative space-y-4 border-l border-border pl-6">
            {ROADMAP_PHASES.map((p) => (
              <li
                key={p.phase}
                className="relative rounded-2xl border border-border bg-card p-5 shadow-card"
              >
                <span className="absolute -left-[2.15rem] top-6 flex size-7 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-brand-foreground">
                  {p.phase}
                </span>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-semibold">{p.title}</h3>
                  <span className="text-xs font-medium text-muted-foreground">{p.months}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* Tools */}
      <Section muted>
        <SectionHeading
          eyebrow="Tools"
          title="Featured tools & calculators"
          action={
            <Button asChild variant="outline">
              <Link to="/tools">
                All tools
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          }
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Calculator,
              title: "Budget calculator",
              desc: "Estimate monthly costs by city and housing type.",
            },
            {
              icon: RouteIcon,
              title: "Roadmap builder",
              desc: "A personalised action plan in six questions.",
            },
            {
              icon: CalendarClock,
              title: "Application timeline",
              desc: "Map deadlines from application to arrival.",
            },
            {
              icon: FileCheck,
              title: "Document checker",
              desc: "Check your file against what's usually requested.",
            },
          ].map((t) => (
            <Link key={t.title} to="/tools">
              <Card className="card-hover h-full border-border bg-card shadow-card">
                <CardHeader className="space-y-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <t.icon className="size-5" aria-hidden="true" />
                  </span>
                  <CardTitle className="text-base">{t.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{t.desc}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </Section>

      {/* Trust strip */}
      <Section>
        <div className="rounded-3xl border border-border bg-card p-8 shadow-card">
          <p className="text-center text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            We always point back to official sources
          </p>
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {TRUSTED_SOURCES.map((s) => (
              <li
                key={s}
                className="rounded-full border border-border bg-secondary px-4 py-2 text-sm font-medium text-muted-foreground"
              >
                {s}
              </li>
            ))}
          </ul>
          <div className="mx-auto mt-8 max-w-2xl">
            <VerifyNotice />
          </div>
        </div>
      </Section>

      {/* Reviews */}
      <Section>
        <SectionHeading
          eyebrow="Reviews"
          title="Trusted by students moving to France"
          description="Ratings and reviews from students we've guided through admissions, visas and arrival."
        />
        <div className="mt-10 space-y-8">
          <ReviewsSummary />
          <ReviewGrid limit={3} />
          <div className="flex justify-center">
            <Button asChild size="lg" variant="outline">
              <Link to="/contact">Read all reviews & get guidance</Link>
            </Button>
          </div>
        </div>
      </Section>

      {/* Newsletter */}
      <Section muted>
        <div className="mx-auto max-w-2xl rounded-3xl border border-border bg-panel-gradient p-8 text-center shadow-card">
          <h2 className="text-2xl font-semibold md:text-3xl">Never miss a rule change</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            One email a month: what changed, who it affects and what to do about it.
          </p>
          <div className="mx-auto mt-6 max-w-md text-left">
            <NewsletterForm />
          </div>
        </div>
      </Section>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
