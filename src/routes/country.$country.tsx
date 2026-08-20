import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, Calendar, CheckCircle2, ExternalLink, Globe2, MapPin, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHero } from "@/components/site/PageHero";
import {
  ChecklistCard,
  RelatedGuides,
  Section,
  SectionHeading,
  TopicCard,
  VerifiedMeta,
  VerifyNotice,
} from "@/components/site/primitives";
import { CafCalculator } from "@/components/tools/CafCalculator";
import { COUNTRIES } from "@/lib/content";
import { getCountryGuide } from "@/lib/country-guides";
import { getCountryProfile, OFFICIAL_PLATFORMS } from "@/lib/country-guides";
import { countrySeo } from "@/lib/seo";
import { applyFigures, useSiteFigures } from "@/lib/site-settings";

export const Route = createFileRoute("/country/$country")({
  head: ({ params }) => {
    const country = COUNTRIES.find((c) => c.slug === params.country);
    if (!country) return { meta: [{ title: "Country guide | France Student Hub" }] };
    return countrySeo(country);
  },
  component: CountryPage,
});

function CountryPage() {
  const { country: slug } = Route.useParams();
  const country = COUNTRIES.find((c) => c.slug === slug);
  if (!country) throw notFound();
  const guide = getCountryGuide(country);
  const profile = getCountryProfile(country.slug);
  const { figures } = useSiteFigures();

  return (
    <>
      <PageHero
        eyebrow="Country guide"
        title={`${country.flag} ${country.name} → France`}
        summary={`A complete, search-friendly guide for applicants from ${country.name}: admission route, documents, visa, funding and arrival steps.`}
        crumbs={[{ label: "Country Guides", to: "/country-guides" }, { label: country.name }]}
      >
        <VerifyNotice />
      </PageHero>

      <Section>
        <div className="grid gap-5 md:grid-cols-3">
          {[country.region, country.campusFrance, country.language].map((item) => (
            <Card key={item} className="rounded-2xl border-border bg-card shadow-card card-hover transition-all duration-300">
              <CardContent className="flex items-center gap-3 p-5">
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  {item === country.region ? (
                    <MapPin className="size-4" />
                  ) : item === country.campusFrance ? (
                    <Globe2 className="size-4" />
                  ) : (
                    <ShieldCheck className="size-4" />
                  )}
                </span>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    At a glance
                  </p>
                  <p className="text-sm font-medium">{item}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow="Guide"
          title="What to do for this route"
          description="These sections are generated from the same editorial framework, so each country page stays consistent while still being specific to your route."
        />
        <div className="mt-6 flex flex-wrap items-center gap-4 border-b border-border pb-6">
          {profile?.lastVerified && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/30 px-2 py-1 rounded-md">
              <CheckCircle2 className="size-3 text-green-500" />
              Verified: {profile.lastVerified}
            </div>
          )}
          {profile?.classification && (
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-brand border-brand/20 bg-brand/5">
                {profile.classification}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {profile.classification === "Category A" && "Standard EEF procedure."}
                {profile.classification === "Category B" && "Specific CF workflow."}
                {profile.classification === "Category C" && "Direct app + CF."}
                {profile.classification === "Category D" && "Direct visa process."}
              </span>
            </div>
          )}
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {guide.map((section) => (
            <Card key={section.key} className="h-full rounded-[1.5rem] overflow-hidden border-border bg-card shadow-card card-hover transition-all duration-300">
              <CardHeader>
                <CardTitle className="text-lg">{section.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {applyFigures(section.body, figures)}
                </p>
                {section.bullets.length > 0 ? (
                  <ChecklistCard
                    title="Key checks"
                    items={section.bullets.map((bullet) => applyFigures(bullet, figures))}
                  />
                ) : null}
                {section.links.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {section.links.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium hover:bg-brand-soft hover:text-brand"
                      >
                        {link.label}
                        <ExternalLink className="size-3" />
                      </a>
                    ))}
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="Country profile" title="What we already know about this country" />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {profile ? (
            <>
              <TopicCard title="Campus France space" description={profile.spaces} />
              <TopicCard title="Timing" description={profile.calendar} />
              <TopicCard title="Documents" description={profile.documents} />
              <TopicCard
                title="Funding and visa"
                description={`${profile.funding} ${profile.visaNote}`}
              />
            </>
          ) : null}
        </div>
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow="Tools"
          title="Estimate housing aid and plan ahead"
          description="CAF is one of the biggest money questions after arrival, so we’re surfacing it directly on the country page."
        />
        <div className="mt-10">
          <CafCalculator />
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="Official links" title="Start from the source" />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {Object.values(OFFICIAL_PLATFORMS).map((platform) => (
            <Card key={platform.label} className="rounded-2xl border-border bg-card shadow-card card-hover transition-all duration-300">
              <CardHeader>
                <CardTitle className="text-base">{platform.label}</CardTitle>
              </CardHeader>
              <CardContent>
                <a
                  href={platform.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-brand underline-offset-4 hover:underline"
                >
                  {platform.note}
                  <ExternalLink className="size-3" />
                </a>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="mt-10">
          <Button asChild className="bg-brand-gradient text-brand-foreground">
            <Link to="/country-guides">
              Back to all country guides
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </Section>
    </>
  );
}
