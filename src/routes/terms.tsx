import { createFileRoute } from "@tanstack/react-router";

import { PageHero } from "@/components/site/PageHero";
import { Section } from "@/components/site/primitives";

const DESC =
  "Terms of use and conditions of sale for France Student Hub guidance services, including pricing, the 14-day right of withdrawal, legal guarantees and dispute resolution under French and EU consumer law.";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions of Sale | France Student Hub" },
      { name: "description", content: DESC },
      { property: "og:title", content: "Terms & Conditions of Sale | France Student Hub" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TermsPage,
});

const CONTACT = "yafemedo@gmail.com";

const BLOCKS: { title: string; body: string; list?: string[] }[] = [
  {
    title: "Scope",
    body: "These terms govern access to France Student Hub and the purchase of our guidance services by consumers, within the meaning of the French Consumer Code and Directive 2011/83/EU on consumer rights. Placing an order means you accept them.",
  },
  {
    title: "What the service is",
    body: "We provide information, tools and personalised guidance on studying, living and working in France. We are an independent private service: we are not a government body, a university, a consulate, a law firm or a registered immigration adviser, and we cannot influence any official decision. Nothing we provide is legal advice.",
  },
  {
    title: "Prices and payment",
    body: "Prices are shown in euros, inclusive of any applicable tax, before you confirm your order. Payment is processed by our payment provider; we never see or store your card details. Accepted methods include Visa, Mastercard, Apple Pay, Google Pay, PayPal and SEPA bank transfer where offered at checkout. Your order is confirmed by email once payment is authorised.",
  },
  {
    title: "Right of withdrawal (14 days)",
    body: "As a consumer you have 14 days from the conclusion of the contract to withdraw without giving a reason and without penalty (Articles L221-18 et seq. of the French Consumer Code). To withdraw, send an unambiguous statement to " +
      CONTACT +
      "; we refund all payments received within 14 days of being informed, using the same payment method.",
    list: [
      "If you ask us to start the service during the withdrawal period, you must confirm that request expressly on a durable medium.",
      "If the service is fully performed during that period with your prior express consent and your acknowledgement that you lose the right of withdrawal, the right is lost once performance is complete.",
      "If you withdraw after performance has begun but before it is complete, you pay only an amount proportionate to what has been provided.",
    ],
  },
  {
    title: "Delivery and legal guarantees",
    body: "We deliver each service within the timeframe stated on its page, and in any event within 30 days. Consumers benefit from the legal guarantee of conformity and the guarantee against hidden defects provided by French law; these guarantees apply regardless of any commercial guarantee.",
  },
  {
    title: "Your responsibilities",
    body: "You are responsible for the accuracy of the information you give us and for the documents you file with any authority. Outcomes of visa, admission, housing or benefit procedures depend on those authorities and cannot be guaranteed by us.",
  },
  {
    title: "Liability",
    body: "We are liable for the proper performance of the services we sell under the conditions of French law. We are not liable for indirect loss, for decisions taken by third parties or authorities, or for errors arising from incomplete or inaccurate information you provide. Nothing in these terms limits liability that cannot lawfully be limited.",
  },
  {
    title: "Accounts",
    body: "You must give a valid email address and keep your credentials confidential. We may suspend an account in case of fraud, abuse or breach of these terms, after informing you where possible.",
  },
  {
    title: "Intellectual property",
    body: "The guides, tools, texts and visual identity of France Student Hub are protected by copyright. Personal, non-commercial use is permitted; republication, scraping or resale requires our written consent. Official texts and figures we cite remain the property of their sources, which we link on each page.",
  },
  {
    title: "Complaints, mediation and disputes",
    body: "Write to " +
      CONTACT +
      " first — most issues are resolved directly. If you are not satisfied, as a consumer you may refer the dispute free of charge to a consumer mediator (Article L612-1 of the French Consumer Code) or use the European Commission's online dispute resolution platform. These terms are governed by French law, without depriving you of the protection of the mandatory rules of your country of residence in the EU.",
  },
];

function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Terms"
        title="Terms of use & conditions of sale"
        summary="The contract between you and France Student Hub: what we deliver, what it costs, your withdrawal rights, and how disputes are handled."
        crumbs={[{ label: "Terms" }]}
      />

      <Section>
        <div className="grid gap-5 md:grid-cols-2">
          {BLOCKS.map((b) => (
            <article key={b.title} className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <h2 className="text-lg font-semibold">{b.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b.body}</p>
              {b.list ? (
                <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                  {b.list.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span aria-hidden="true" className="text-brand">
                        •
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </article>
          ))}
        </div>
      </Section>
    </>
  );
}
