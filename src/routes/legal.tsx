import { createFileRoute } from "@tanstack/react-router";

import { PageHero } from "@/components/site/PageHero";
import { Section, SourcePolicyBlock } from "@/components/site/primitives";

const DESC =
  "Legal notice, editorial disclaimer and source policy for France Student Hub, an independent information project for international students.";

export const Route = createFileRoute("/legal")({
  head: () => ({
    meta: [
      { title: "Legal & Disclaimer | France Student Hub" },
      { name: "description", content: DESC },
      { property: "og:title", content: "Legal & Disclaimer | France Student Hub" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LegalPage,
});

const BLOCKS = [
  {
    title: "Who we are",
    body: "France Student Hub is an independent information project for international students. We are not a government body, a university, a consulate, a law firm or an immigration adviser, and we have no decision-making role in any procedure.",
  },
  {
    title: "General information only",
    body: "Our content explains publicly documented procedures in plain language. It is not legal advice and cannot replace an official decision or a consultation with a qualified professional. Individual outcomes depend on your file and the authority handling it.",
  },
  {
    title: "Verification and dating",
    body: "Informational cards carry a “Last verified” date and a link to the official source. Rules change, and there can be a gap between a change and our next review — always confirm with the official source before acting.",
  },
  {
    title: "Accuracy of published content",
    body: "News items, directory listings, figures and statistics are summaries prepared for guidance. Rules change frequently, so always confirm current requirements with the official source linked on each page before you act.",
  },
  {
    title: "External links",
    body: "We link to official and institutional websites for verification. We are not responsible for the content, availability or policies of external sites.",
  },
  {
    title: "Data and privacy",
    body: "Tools such as the budget calculator and roadmap builder store your answers in your browser's local storage only. Nothing is transmitted to a server, and the newsletter form in this build does not collect or send data.",
  },
  {
    title: "Corrections",
    body: "If a page is out of date or inaccurate, we want to fix it. A correction channel will be published alongside the editorial process as the platform grows.",
  },
];

function LegalPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Legal notice & disclaimer"
        summary="How we publish, what our content is and is not, and how we handle sources, dates and your data."
        crumbs={[{ label: "Legal & Disclaimer" }]}
      />

      <Section>
        <div className="grid gap-5 md:grid-cols-2">
          {BLOCKS.map((b) => (
            <article key={b.title} className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <h2 className="text-lg font-semibold">{b.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b.body}</p>
            </article>
          ))}
        </div>
        <div className="mt-10">
          <SourcePolicyBlock />
        </div>
      </Section>
    </>
  );
}
