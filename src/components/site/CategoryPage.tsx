import { applyFigures, useSiteFigures } from "@/lib/site-settings";

export function CategoryPage({
  slug,
  children,
}: {
  slug: keyof typeof CATEGORY_PAGES;
  children?: ReactNode;
}) {
  const data = CATEGORY_PAGES[slug]!;
  const { figures } = useSiteFigures();

  return (
    <>
      <PageHero
        eyebrow={data.eyebrow}
        title={data.title}
        summary={applyFigures(data.summary, figures)}
        crumbs={[{ label: data.title }]}
      >
        <VerifyNotice />
      </PageHero>

      <FaqStructuredData faqs={data.faqs.map(f => ({ q: f.q, a: applyFigures(f.a, figures) }))} />

      {children}

      {data.topics.length > 0 ? (
        <Section>
          <SectionHeading
            eyebrow="Guides"
            title={`Key topics in ${data.title.toLowerCase()}`}
            description="Each topic gives you the essentials, what to prepare and an official source to check before you act."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.topics.map((topic) => (
              <TopicCard 
                key={topic.title} 
                {...topic} 
                description={applyFigures(topic.description, figures)}
              />
            ))}
          </div>
        </Section>
      ) : null}

      <Section>
        <SectionHeading
          eyebrow="Use this guide"
          title={`How to work through ${data.title.toLowerCase()}`}
          description="Start with the decisions that affect your route, get your documents in order, then confirm the latest rule with the official source before submitting or paying for anything."
        />
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            {
              number: "01",
              title: "Orient yourself",
              body: applyFigures(data.topics[0]?.description ?? data.summary, figures),
            },
            {
              number: "02",
              title: "Prepare deliberately",
              body: "Use the checklist to organise documents, dates and decisions before you start a time-sensitive step.",
            },
            {
              number: "03",
              title: "Verify before acting",
              body: "Use the dated official links on this page to confirm the process for your nationality, institution and situation.",
            },
          ].map((step) => (
            <article
              key={step.number}
              className="rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <p className="text-xs font-bold tracking-[0.16em] text-brand">{step.number}</p>
              <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section muted>
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <ChecklistCard 
            title="Your checklist" 
            items={data.checklist.map(item => applyFigures(item, figures))} 
          />
          <div className="space-y-5">
            <SectionHeading title="Frequently asked" />
            <Accordion
              type="single"
              collapsible
              className="rounded-2xl border border-border bg-card px-5"
            >
              {data.faqs.map((f) => (
                <AccordionItem key={f.q} value={f.q}>
                  <AccordionTrigger className="text-left text-base font-semibold">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                    {applyFigures(f.a, figures)}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeading
          eyebrow="Latest updates"
          title={`What changed recently in ${data.title.toLowerCase()}`}
          description="These short updates highlight recent rule, deadline or process changes that are worth checking before you apply or renew."
        />
        <div className="mt-8">
          <LatestUpdates items={getLatestUpdates(slug).map(u => ({ ...u, summary: applyFigures(u.summary, figures) }))} />
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="Keep going" title="Related guides" />
        <div className="mt-8">
          <RelatedGuides links={getRelatedGuides(slug)} />
        </div>
        <div className="mt-10">
          <SourcePolicyBlock />
        </div>
      </Section>
    </>
  );
}
import type { ReactNode } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { CATEGORY_PAGES, getLatestUpdates, getRelatedGuides } from "@/lib/content";
import { PageHero } from "./PageHero";
import { FaqStructuredData } from "./FaqStructuredData";
import {
  ChecklistCard,
  LatestUpdates,
  VerifyNotice,
  RelatedGuides,
  Section,
  SectionHeading,
  SourcePolicyBlock,
  TopicCard,
} from "./primitives";
