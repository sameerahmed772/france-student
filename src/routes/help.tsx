import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertCircle, MapPin, Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHero } from "@/components/site/PageHero";
import {
  VerifyNotice,
  EmptyState,
  LatestUpdates,
  RelatedGuides,
  Section,
  SectionHeading,
  SourcePolicyBlock,
  WarningCard,
} from "@/components/site/primitives";
import { PROBLEMS, SERVICES, getLatestUpdates } from "@/lib/content";
import { cn } from "@/lib/utils";

const DESC =
  "Stuck? Scenario-based help for visa refusals, housing emergencies, guarantors, CAF and social security, plus a searchable directory of student support services.";

export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "I Have a Problem | France Student Hub" },
      { name: "description", content: DESC },
      { property: "og:title", content: "I Have a Problem | France Student Hub" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HelpPage,
});

const URGENCY_STYLES: Record<string, string> = {
  Urgent: "bg-destructive/10 text-destructive",
  Important: "bg-warning/15 text-warning-foreground",
  "Plan ahead": "bg-secondary text-muted-foreground",
};

const TYPES = ["All", "Association", "Food assistance", "Domiciliation", "Legal help", "Healthcare", "Student support"] as const;

function HelpPage() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<(typeof TYPES)[number]>("All");
  const [city, setCity] = useState("All cities");

  const cities = useMemo(() => ["All cities", ...Array.from(new Set(SERVICES.map((s) => s.city))).sort()], []);

  const results = useMemo(
    () =>
      SERVICES.filter(
        (s) =>
          (type === "All" || s.type === type) &&
          (city === "All cities" || s.city === city) &&
          (s.name + s.description).toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [query, type, city],
  );

  return (
    <>
      <PageHero
        eyebrow="Get help"
        title="I have a problem"
        summary="Start from your situation. Each scenario explains what usually happens next, what to prepare and where to find qualified support."
        crumbs={[{ label: "I Have a Problem" }]}
      >
        <VerifyNotice />
      </PageHero>

      <Section>
        <SectionHeading eyebrow="Scenarios" title="What is happening right now?" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROBLEMS.map((p) => (
            <Card key={p.slug} className="card-hover h-full border-border bg-card shadow-card">
              <CardHeader className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <AlertCircle className="size-5" aria-hidden="true" />
                  </span>
                  <Badge variant="secondary" className={URGENCY_STYLES[p.urgency]}>
                    {p.urgency}
                  </Badge>
                </div>
                <CardTitle className="text-base leading-snug">{p.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">{p.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <WarningCard title="If a deadline is involved, act today">
            Administrative decisions often carry a short response window. Note every date, keep the original letter and
            seek qualified help immediately rather than waiting.
          </WarningCard>
          <WarningCard title="Free help exists — you should not have to pay for basic support">
            Student services, university international offices and associations provide free guidance. Be cautious with
            anyone charging for access to a free public procedure.
          </WarningCard>
        </div>
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow="Latest updates"
          title="Recent changes that can affect students in trouble"
          description="Administrative deadlines, housing rules and support pathways change often. These recent updates are worth checking if your issue is time-sensitive."
        />
        <div className="mt-8">
          <LatestUpdates items={getLatestUpdates("help")} />
        </div>
      </Section>

      <Section muted id="directory">
        <SectionHeading
          eyebrow="Directory"
          title="Find help near you"
          description="A directory of organisations that support students: associations, food assistance, domiciliation, legal help, healthcare and campus support."
        />

        <div className="mt-8 grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search services"
              aria-label="Search services"
              className="bg-card pl-10"
            />
          </div>
          <Select value={city} onValueChange={setCity}>
            <SelectTrigger className="bg-card md:w-48" aria-label="Filter by city">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {cities.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            onClick={() => {
              setQuery("");
              setType("All");
              setCity("All cities");
            }}
          >
            Reset
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by service type">
          {TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              aria-pressed={type === t}
              className={cn(
                "rounded-full border border-border px-3.5 py-1.5 text-sm font-medium transition-colors",
                type === t ? "bg-brand-gradient text-brand-foreground" : "bg-card hover:bg-secondary",
              )}
            >
              {t}
            </button>
          ))}
        </div>

        {results.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              title="No services match your filters"
              description="No organisations match these filters. Try another city or clear the filters."
            />
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((s) => (
              <Card key={s.id} className="card-hover h-full border-border bg-card shadow-card">
                <CardHeader className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary" className="bg-brand-soft text-brand">
                      {s.type}
                    </Badge>
                    <Badge variant="outline" className="border-success/40 text-success">
                      {s.cost}
                    </Badge>
                  </div>
                  <CardTitle className="text-base leading-snug">{s.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm leading-relaxed text-muted-foreground">{s.description}</p>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {s.city}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </Section>

      <Section>
        <SectionHeading eyebrow="Keep going" title="Related guides" />
        <div className="mt-8">
          <RelatedGuides
            links={[
              { title: "Visa & immigration", to: "/visa-immigration" },
              { title: "Housing & domiciliation", to: "/housing" },
              { title: "Money & financial aid", to: "/money" },
              { title: "Healthcare & social security", to: "/healthcare" },
            ]}
          />
        </div>
        <p className="mt-8 text-sm text-muted-foreground">
          Looking for the legal details?{" "}
          <Link to="/legal" className="font-medium text-brand underline-offset-4 hover:underline">
            Read our legal notice and disclaimer
          </Link>
          .
        </p>
        <div className="mt-8">
          <RelatedGuides
            links={[
              { title: "Visa & immigration", to: "/visa-immigration" },
              { title: "Housing & domiciliation", to: "/housing" },
              { title: "Money & financial aid", to: "/money" },
              { title: "Healthcare & social security", to: "/healthcare" },
            ]}
          />
        </div>
        <div className="mt-8">
          <SourcePolicyBlock />
        </div>
      </Section>
    </>
  );
}
