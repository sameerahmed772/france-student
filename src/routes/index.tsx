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
  Star,
  ChevronRight,
  Zap,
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

export const Route = createFileRoute("/")(
  {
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
  },
);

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
      {/* ════════════════════ HERO ════════════════════ */}
      <section className="relative overflow-hidden border-b border-border/50">
        {/* Multi-layer gradient background */}
        <div className="absolute inset-0 bg-hero-gradient" aria-hidden="true" />
        <div className="absolute inset-0 bg-mesh-gradient opacity-50" aria-hidden="true" />
        <div
          className="pointer-events-none absolute inset-0 surface-grid opacity-25"
          aria-hidden="true"
        />

        {/* Floating decorative shapes */}
        <div
          className="pointer-events-none absolute left-[10%] top-[15%] size-3 rounded-full bg-brand/30 blur-[1px] animate-float"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute right-[20%] top-[25%] size-2 rounded-full bg-warning/40 blur-[1px] animate-float [animation-delay:-2s]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute left-[55%] top-[10%] size-4 rounded-full border border-brand/20 animate-float [animation-delay:-4s]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute right-[12%] top-[60%] size-2.5 rounded-full bg-info/30 blur-[1px] animate-float [animation-delay:-6s]"
          aria-hidden="true"
        />

        <div className="container-page relative grid gap-12 py-20 md:py-32 lg:grid-cols-[minmax(0,1.05fr)_minmax(20rem,0.75fr)] lg:items-center">
          <div className="max-w-3xl space-y-7 animate-enter">
            <Eyebrow>France for international students</Eyebrow>
            <h1 className="text-balance text-4xl font-bold leading-[1.02] md:text-6xl lg:text-[3.5rem]">
              A clearer way to{" "}
              <span className="text-gradient-brand">study, live, work and settle</span> in France.
            </h1>
            <p className="text-pretty text-lg leading-relaxed text-muted-foreground md:text-xl max-w-2xl">
              Clear guidance for visas, housing, money, health and paperwork, with sources to check
              and tools that help you make a plan.
            </p>

            {/* Search bar with glow */}
            <form
              className="flex flex-col gap-3 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                setSearchOpen(true);
              }}
            >
              <div className="relative flex-1 group">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-brand"
                  aria-hidden="true"
                />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="What do you need help with?"
                  aria-label="What do you need help with?"
                  className="h-14 rounded-full border-border/60 bg-card/80 pl-12 text-base shadow-card backdrop-blur-sm transition-all focus:shadow-glow focus:border-brand/40"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="h-14 rounded-full bg-brand-gradient px-8 text-brand-foreground shadow-glow hover:shadow-lg hover:scale-[1.02] transition-all duration-200"
              >
                <Search className="size-4 mr-1" aria-hidden="true" />
                Search
              </Button>
            </form>

            {/* Quick search tags */}
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="font-medium">Popular:</span>
              {["VLS-TS validation", "Visale guarantor", "Social security", "CAF housing aid"].map(
                (t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    className="rounded-full border border-border/60 bg-card/70 px-3 py-1 text-xs font-medium backdrop-blur-sm transition-all hover:border-brand/40 hover:text-foreground hover:shadow-sm hover:scale-[1.03]"
                  >
                    {t}
                  </button>
                ),
              )}
            </div>

            {/* Trust indicators */}
            <div className="grid gap-3 pt-2 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, label: "Moderated marketplace", value: "Admin reviewed" },
                { icon: Stars, label: "High-trust guidance", value: "Official sources" },
                { icon: Landmark, label: "Local student help", value: "France-focused" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="group rounded-2xl border border-border/60 bg-card/70 p-4 shadow-card backdrop-blur-sm transition-all duration-300 hover:shadow-lift hover:border-brand/30 hover:-translate-y-0.5"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand transition-colors group-hover:bg-brand group-hover:text-brand-foreground">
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

          {/* Hero card */}
          <div className="relative hidden lg:block animate-enter [animation-delay:150ms]">
            <div
              className="absolute -inset-8 rounded-[2.5rem] bg-brand/8 blur-3xl animate-glow-breathe"
              aria-hidden="true"
            />
            <Card className="card-3d relative overflow-hidden rounded-[2rem] border-brand/15 bg-card/90 shadow-deep backdrop-blur-sm">
              {/* Gradient accent top */}
              <div
                className="absolute inset-x-0 top-0 h-1 bg-brand-gradient"
                aria-hidden="true"
              />
              <CardHeader className="border-b border-border/50 bg-gradient-to-br from-brand/8 via-card to-card pb-5">
                <div className="flex items-center justify-between">
                  <Badge className="bg-brand-soft text-brand border-brand/20">Your France plan</Badge>
                  <Sparkles className="size-5 text-brand animate-glow-breathe" aria-hidden="true" />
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
                      className="group flex items-center gap-3 rounded-2xl border border-border/60 bg-background/60 p-3 transition-all duration-200 hover:border-brand/30 hover:bg-brand-soft/30"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-sm font-bold text-brand-foreground shadow-sm">
                        {index + 1}
                      </span>
                      <span className="text-sm font-semibold">{item}</span>
                      <ArrowRight
                        className="ml-auto size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                        aria-hidden="true"
                      />
                    </div>
                  ),
                )}
                <Button asChild className="mt-3 w-full rounded-xl bg-brand-gradient text-brand-foreground shadow-glow hover:shadow-lg transition-all">
                  <Link to="/planner">
                    Open my planner <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ════════════════════ MARKETPLACE ════════════════════ */}
      <Section>
        <SectionHeading
          eyebrow="Marketplace"
          title="Accommodation and buy/sell"
          description="Browse public listings first, then create an account if you want to post or chat. Admin approval is required before a listing goes live."
          action={
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/marketplace">
                Open marketplace
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          }
        />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <Card className="glow-card overflow-hidden rounded-[1.5rem] border-border/60 bg-card shadow-card">
            <div className="absolute inset-x-0 top-0 h-0.5 bg-brand-gradient" aria-hidden="true" />
            <CardHeader>
              <CardTitle className="text-lg">Find housing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p>
                Student rentals, room shares and accommodation offers, with CAF, Visale and domicile
                details.
              </p>
              <Button asChild variant="outline" className="w-full rounded-xl">
                <Link to="/find-accommodation">Browse accommodation</Link>
              </Button>
            </CardContent>
          </Card>
          <Card className="glow-card overflow-hidden rounded-[1.5rem] border-border/60 bg-card shadow-card">
            <div className="absolute inset-x-0 top-0 h-0.5 bg-gold-gradient" aria-hidden="true" />
            <CardHeader>
              <CardTitle className="text-lg">Buy and sell</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p>
                Furniture, phones, bikes and student essentials. Users must be verified by admin
                first.
              </p>
              <Button asChild variant="outline" className="w-full rounded-xl">
                <Link to="/marketplace">Post or search listings</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </Section>

      {/* ════════════════════ JOURNEYS ════════════════════ */}
      <Section>
        <SectionHeading
          eyebrow="Start here"
          title="Where are you in your France journey?"
          description="Four entry points, each leading to a curated path of guides, checklists and tools."
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {JOURNEYS.map((j, idx) => {
            const Icon = JOURNEY_ICONS[j.icon];
            return (
              <Link key={j.to} to={j.to} className="group">
                <Card
                  className="card-3d h-full overflow-hidden rounded-[1.5rem] border-border/60 bg-card shadow-card"
                  style={{ animationDelay: `${idx * 80}ms` }}
                >
                  {/* Gradient top accent */}
                  <div
                    className="h-1 bg-brand-gradient opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                  <CardHeader className="space-y-3">
                    <span className="relative flex size-12 items-center justify-center rounded-xl bg-brand-soft text-brand transition-all duration-300 group-hover:bg-brand group-hover:text-brand-foreground group-hover:shadow-glow">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <CardTitle className="text-lg leading-snug">{j.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground">{j.description}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-all group-hover:gap-2.5">
                      Explore
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-1"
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

      {/* ════════════════════ COUNTRY SELECTOR ════════════════════ */}
      <Section muted>
        <SectionHeading
          eyebrow="Popular routes"
          title="Coming to France from the countries we see most"
          description="A shorter list for the homepage so people can scan quickly. The full directory still has all 21 country guides, each with the same step-by-step structure."
          action={
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/country-guides">
                All country guides
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          }
        />
        <div className="mt-8 flex flex-wrap gap-2.5">
          {POPULAR_COUNTRIES.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => {
                setCountry(c.name);
                void navigate({ to: "/country-guides" });
              }}
              aria-pressed={country === c.name}
              className="inline-flex items-center gap-2.5 rounded-full border border-border/60 bg-card/80 px-4 py-2.5 text-sm font-medium shadow-card backdrop-blur-sm transition-all duration-200 hover:shadow-lift hover:border-brand/30 hover:-translate-y-1 hover:scale-[1.03]"
            >
              <span className="text-lg" aria-hidden="true">{c.flag}</span>
              {c.name}
            </button>
          ))}
        </div>
        <p className="mt-5 text-sm text-muted-foreground">
          Need a different route? Search the full country guide index for your exact case.
        </p>
      </Section>

      {/* ════════════════════ POPULAR GUIDES ════════════════════ */}
      <Section>
        <SectionHeading eyebrow="Most read" title="Popular guides" />
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {POPULAR_GUIDES.map((g, idx) => (
            <Link key={g.title} to={g.to}>
              <Card className="glow-card group h-full overflow-hidden rounded-[1.5rem] border-border/60 bg-card shadow-card">
                {/* Gradient top accent */}
                <div className="h-1 bg-brand-gradient" aria-hidden="true" />
                <CardHeader className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-brand-soft text-brand border-brand/15">
                      {g.category}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{g.read} read</span>
                  </div>
                  <CardTitle className="text-lg leading-snug group-hover:text-brand transition-colors">
                    {g.title}
                  </CardTitle>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </Section>

      {/* ════════════════════ LATEST CHANGES ════════════════════ */}
      <Section muted>
        <SectionHeading
          eyebrow="What changed"
          title="Latest rule changes & updates"
          description="A timeline of tracked updates, with impact level, who is affected and an official source."
          action={
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/news">
                All updates
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          }
        />
        <div className="mt-10 relative">
          {/* Timeline connector line */}
          <div
            className="absolute left-6 top-0 bottom-0 w-px hidden md:block"
            style={{
              background:
                "linear-gradient(180deg, oklch(0.50 0.18 275 / 0.3) 0%, oklch(0.50 0.18 275 / 0.05) 100%)",
            }}
            aria-hidden="true"
          />
          <ul className="space-y-4">
            {NEWS.slice(0, 4).map((n, idx) => (
              <li
                key={n.id}
                className="relative md:pl-14 rounded-2xl border border-border/60 bg-card/90 p-5 shadow-card backdrop-blur-sm transition-all duration-200 hover:shadow-lift hover:border-brand/20"
              >
                {/* Timeline dot */}
                <div
                  className="absolute left-[1.25rem] top-6 hidden md:flex size-4 items-center justify-center rounded-full border-2 border-brand bg-card"
                  aria-hidden="true"
                >
                  <div className="size-1.5 rounded-full bg-brand" />
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <time dateTime={n.isoDate} className="font-medium text-foreground">
                    {n.date}
                  </time>
                  <Badge variant="secondary" className="bg-brand-soft text-brand border-brand/15">
                    {n.category}
                  </Badge>
                  <span
                    className={
                      "inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-semibold " +
                      (n.impact === "High"
                        ? "bg-destructive text-destructive-foreground border-transparent animate-badge-pulse"
                        : n.impact === "Medium"
                          ? "bg-warning text-warning-foreground border-transparent"
                          : "border-border text-foreground")
                    }
                  >
                    {n.impact === "High" && <Zap className="size-3" aria-hidden="true" />}
                    {n.impact} impact
                  </span>
                </div>
                <h3 className="mt-2 text-base font-semibold">{n.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{n.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* ════════════════════ ROADMAP ════════════════════ */}
      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.25fr] lg:items-start">
          <div className="space-y-5">
            <Eyebrow>The plan</Eyebrow>
            <h2 className="text-3xl font-bold leading-tight md:text-4xl">
              Your France Student Roadmap
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              Six phases from first application to renewal. Answer six questions and we turn this
              into a personalised action plan, saved on your device.
            </p>
            <div className="flex flex-wrap gap-3">
              <RoadmapDialog>
                <Button size="lg" className="rounded-full bg-brand-gradient text-brand-foreground shadow-glow hover:shadow-lg hover:scale-[1.02] transition-all">
                  <Sparkles className="size-4" aria-hidden="true" />
                  Build my roadmap
                </Button>
              </RoadmapDialog>
              <Button asChild size="lg" variant="outline" className="rounded-full">
                <Link to="/planner">Open command center</Link>
              </Button>
            </div>
          </div>
          <ol className="relative space-y-4 pl-8">
            {/* Animated glowing connector */}
            <div
              className="absolute left-[0.9rem] top-4 bottom-4 w-0.5 rounded-full"
              style={{
                background:
                  "linear-gradient(180deg, oklch(0.50 0.18 275 / 0.5) 0%, oklch(0.72 0.18 68 / 0.3) 50%, oklch(0.50 0.18 275 / 0.1) 100%)",
              }}
              aria-hidden="true"
            />
            {ROADMAP_PHASES.map((p, idx) => (
              <li
                key={p.phase}
                className="relative rounded-2xl border border-border/60 bg-card/90 p-5 shadow-card backdrop-blur-sm transition-all duration-200 hover:shadow-lift hover:border-brand/25"
              >
                <span className="absolute -left-[1.6rem] top-5 flex size-8 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-brand-foreground shadow-glow ring-4 ring-background">
                  {p.phase}
                </span>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-semibold">{p.title}</h3>
                  <span className="text-xs font-medium text-muted-foreground rounded-full bg-secondary px-2.5 py-0.5">
                    {p.months}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* ════════════════════ TOOLS ════════════════════ */}
      <Section muted>
        <SectionHeading
          eyebrow="Tools"
          title="Featured tools & calculators"
          action={
            <Button asChild variant="outline" className="rounded-full">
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
              color: "oklch(0.55 0.16 155)",
            },
            {
              icon: RouteIcon,
              title: "Roadmap builder",
              desc: "A personalised action plan in six questions.",
              color: "oklch(0.50 0.18 275)",
            },
            {
              icon: CalendarClock,
              title: "Application timeline",
              desc: "Map deadlines from application to arrival.",
              color: "oklch(0.72 0.18 68)",
            },
            {
              icon: FileCheck,
              title: "Document checker",
              desc: "Check your file against what's usually requested.",
              color: "oklch(0.56 0.14 245)",
            },
          ].map((t) => (
            <Link key={t.title} to="/tools" className="group">
              <Card className="card-3d h-full overflow-hidden rounded-[1.5rem] border-border/60 bg-card shadow-card">
                <CardHeader className="space-y-3">
                  <span className="relative flex size-12 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <t.icon className="size-5 relative z-10" aria-hidden="true" />
                    {/* Icon glow */}
                    <div
                      className="absolute inset-0 rounded-xl opacity-0 blur-lg transition-opacity duration-300 group-hover:opacity-30"
                      style={{ background: t.color }}
                      aria-hidden="true"
                    />
                  </span>
                  <CardTitle className="text-base">{t.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{t.desc}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5">
                    Try it <ChevronRight className="size-3" aria-hidden="true" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </Section>

      {/* ════════════════════ TRUST STRIP ════════════════════ */}
      <Section>
        <div className="rounded-3xl border border-border/60 bg-card/90 p-8 shadow-card backdrop-blur-sm overflow-hidden">
          <p className="text-center text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            We always point back to official sources
          </p>
          {/* Marquee scroll */}
          <div className="mt-6 relative overflow-hidden">
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-16 z-10 bg-gradient-to-r from-card/90 to-transparent" aria-hidden="true" />
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 z-10 bg-gradient-to-l from-card/90 to-transparent" aria-hidden="true" />
            <div className="marquee-track">
              {[...TRUSTED_SOURCES, ...TRUSTED_SOURCES].map((s, idx) => (
                <span
                  key={`${s}-${idx}`}
                  className="mx-2 shrink-0 rounded-full border border-border/50 bg-secondary/60 px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground hover:border-brand/30"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
          <div className="mx-auto mt-8 max-w-2xl">
            <VerifyNotice />
          </div>
        </div>
      </Section>

      {/* ════════════════════ REVIEWS ════════════════════ */}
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
            <Button asChild size="lg" variant="outline" className="rounded-full">
              <Link to="/contact">Read all reviews & get guidance</Link>
            </Button>
          </div>
        </div>
      </Section>

      {/* ════════════════════ NEWSLETTER CTA ════════════════════ */}
      <Section muted>
        <div className="relative mx-auto max-w-2xl overflow-hidden rounded-3xl border border-border/60 bg-card/80 p-8 text-center shadow-card backdrop-blur-sm">
          {/* Mesh gradient background */}
          <div className="absolute inset-0 bg-mesh-gradient opacity-30" aria-hidden="true" />
          {/* Decorative sparkles */}
          <div
            className="pointer-events-none absolute left-[10%] top-[20%] size-2 rounded-full bg-brand/30 blur-[1px] animate-float"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute right-[15%] top-[30%] size-1.5 rounded-full bg-warning/40 blur-[1px] animate-float [animation-delay:-3s]"
            aria-hidden="true"
          />
          <div className="relative">
            <h2 className="text-2xl font-bold md:text-3xl">Never miss a rule change</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              One email a month: what changed, who it affects and what to do about it.
            </p>
            <div className="mx-auto mt-6 max-w-md text-left">
              <NewsletterForm />
            </div>
          </div>
        </div>
      </Section>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
