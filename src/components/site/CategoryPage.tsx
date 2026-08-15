import type { ReactNode } from "react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { CATEGORY_PAGES, getLatestUpdates, getRelatedGuides } from "@/lib/content";
import { PageHero } from "./PageHero";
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

export function CategoryPage({ slug, children }: { slug: keyof typeof CATEGORY_PAGES; children?: ReactNode }) {
  const data = CATEGORY_PAGES[slug]!;

  return (
    <>
      <PageHero
        eyebrow={data.eyebrow}
        title={data.title}
        summary={data.summary}
        crumbs={[{ label: data.title }]}
      >
        <VerifyNotice />
      </PageHero>

      {children}

      {data.topics.length > 0 ? (
        <Section>
          <SectionHeading
            eyebrow="Guides"
            title={`Key topics in ${data.title.toLowerCase()}`}
            description="Each guide follows the same pattern: summary, step-by-step sections, checklists, warnings and an official source with a verification date."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.topics.map((topic) => (
              <TopicCard key={topic.title} {...topic} />
            ))}
          </div>
        </Section>
      ) : null}

      <Section muted>
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <ChecklistCard title="Your checklist" items={data.checklist} />
          <div className="space-y-5">
            <SectionHeading title="Frequently asked" />
            <Accordion type="single" collapsible className="rounded-2xl border border-border bg-card px-5">
              {data.faqs.map((f) => (
                <AccordionItem key={f.q} value={f.q}>
                  <AccordionTrigger className="text-left text-base font-semibold">{f.q}</AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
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
          <LatestUpdates items={getLatestUpdates(slug)} />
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
