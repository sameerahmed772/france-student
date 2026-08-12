import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, Scale } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHero } from "@/components/site/PageHero";
import {
  ChecklistCard,
  VerifyNotice,
  RelatedGuides,
  Section,
  SectionHeading,
  SourcePolicyBlock,
  VerifiedMeta,
  WarningCard,
} from "@/components/site/primitives";
import { VISA_CARDS } from "@/lib/content";
import { cn } from "@/lib/utils";

const DESC =
  "Student visa, VLS-TS validation, ANEF, residence permit renewal, change of address, lost permits, refusals and post-study routes.";

export const Route = createFileRoute("/visa-immigration")({
  head: () => ({
    meta: [
      { title: "Visa & Immigration | France Student Hub" },
      { name: "description", content: DESC },
      { property: "og:title", content: "Visa & Immigration | France Student Hub" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VisaPage,
});

const KIND_STYLES: Record<string, string> = {
  Procedure: "bg-brand-soft text-brand",
  Renewal: "bg-secondary text-secondary-foreground",
  Problem: "bg-destructive/10 text-destructive",
  "After studies": "bg-accent text-accent-foreground",
};

function VisaPage() {
  const [open, setOpen] = useState<string | null>(VISA_CARDS[0]!.slug);

  return (
    <>
      <PageHero
        eyebrow="Visa & immigration"
        title="Visa & Immigration"
        summary="The procedures students meet most often, each with the steps involved, a verification date and a link to the official source."
        crumbs={[{ label: "Visa & Immigration" }]}
      >
        <VerifyNotice />
      </PageHero>

      <Section>
        <div className="rounded-2xl border border-info/40 bg-info/10 p-5">
          <p className="flex items-center gap-2 font-semibold">
            <Scale className="size-4 text-info" aria-hidden="true" />
            General information, not legal advice
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Everything on this page is general information about publicly documented procedures. It is not legal advice
            and does not create any right or expectation. Individual cases depend on your file, your nationality and the
            authority handling it. For a decision that affects your status, consult a qualified professional or the
            competent administration.
          </p>
        </div>

        <div className="mt-10">
          <SectionHeading
            eyebrow="Procedures"
            title="Choose your situation"
            description="Open a card to see the typical steps. Dates show when we last checked the official source."
          />
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {VISA_CARDS.map((card) => {
            const isOpen = open === card.slug;
            return (
              <Card key={card.slug} className="border-border bg-card shadow-card">
                <CardHeader className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <Badge variant="secondary" className={KIND_STYLES[card.kind]}>
                      {card.kind}
                    </Badge>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : card.slug)}
                      aria-expanded={isOpen}
                      aria-controls={`visa-${card.slug}`}
                      className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs font-medium transition-colors hover:bg-secondary"
                    >
                      {isOpen ? "Hide steps" : "Show steps"}
                      <ChevronDown className={cn("size-3.5 transition-transform", isOpen && "rotate-180")} aria-hidden="true" />
                    </button>
                  </div>
                  <CardTitle className="text-lg leading-snug">{card.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-relaxed text-muted-foreground">{card.summary}</p>
                  <div id={`visa-${card.slug}`} hidden={!isOpen}>
                    <ol className="space-y-2.5 border-l border-border pl-5">
                      {card.steps.map((s, i) => (
                        <li key={s} className="relative text-sm text-muted-foreground">
                          <span className="absolute -left-[1.65rem] flex size-5 items-center justify-center rounded-full bg-brand-soft text-[10px] font-bold text-brand">
                            {i + 1}
                          </span>
                          {s}
                        </li>
                      ))}
                    </ol>
                  </div>
                  <VerifiedMeta verification={card.verification} />
                </CardContent>
              </Card>
            );
          })}
        </div>
      </Section>

      <Section muted>
        <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-start">
          <ChecklistCard
            title="Keep your immigration file healthy"
            items={[
              "Note your permit expiry date and the renewal window today",
              "Keep every receipt (récépissé) and confirmation email",
              "Declare address changes promptly",
              "Keep enrolment certificates for each academic year",
              "Never let your status lapse while waiting for an appointment",
            ]}
          />
          <div className="space-y-5">
            <WarningCard title="Deadlines are short and strict">
              A refusal or a request for documents usually comes with a fixed deadline. Missing it can close the route
              entirely. Read every letter the day it arrives and note the dates.
            </WarningCard>
            <WarningCard title="Beware of paid “fast-track” intermediaries">
              Official procedures do not require a paid intermediary. If someone guarantees a result for a fee, treat it
              as a red flag.
            </WarningCard>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="Keep going" title="Related guides" />
        <div className="mt-8">
          <RelatedGuides
            links={[
              { title: "Housing & domiciliation", to: "/housing" },
              { title: "Documents & administration", to: "/documents" },
              { title: "Jobs & apprenticeships", to: "/jobs" },
              { title: "I have a problem", to: "/help" },
            ]}
          />
        </div>
        <div className="mt-10">
          <SourcePolicyBlock />
        </div>
      </Section>
    </>
  );
}
