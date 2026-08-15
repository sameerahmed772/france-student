type Faq = { q: string; a: string };

export function FaqStructuredData({ faqs }: { faqs: Faq[] }) {
  if (faqs.length === 0) return null;

  const schema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  }).replace(/</g, "\\u003c");

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />;
}
