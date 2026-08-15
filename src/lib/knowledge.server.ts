import { CATEGORY_PAGES, CITIES, COUNTRIES, NEWS, SERVICES, TOOLS, VISA_CARDS } from "./content";
import { COUNTRY_PROFILES, OFFICIAL_PLATFORMS } from "./country-guides";
import { CONTACT_EMAIL, GUIDANCE_PLANS, SCHOLARSHIP_DB, UNIVERSITIES } from "./tools-data";

/** Compact, text-only snapshot of everything published on the site. */
export function buildKnowledgeBase(): string {
  const parts: string[] = [];

  parts.push(
    "## Categories\n" +
      Object.entries(CATEGORY_PAGES)
        .map(
          ([slug, c]) =>
            `- ${c.title} (/${slug}): ${c.summary}\n  Topics: ${c.topics
              .map((t) => `${t.title} — ${t.description}`)
              .join("; ")}\n  Checklist: ${c.checklist.join("; ")}\n  FAQs: ${c.faqs
              .map((f) => `${f.q} — ${f.a}`)
              .join("; ")}`,
        )
        .join("\n"),
  );

  parts.push(
    "## Visa & residence permits\n" +
      VISA_CARDS.map((v) => `- ${v.title}: ${v.summary} Steps: ${v.steps.join(" > ")}`).join("\n"),
  );

  parts.push(
    "## Cities & monthly budgets\n" +
      CITIES.map(
        (c) =>
          `- ${c.name}: rent ${c.rent}, total monthly budget ${c.monthlyBudget}, region ${c.region}, housing pressure ${c.housingPressure}. ${c.note}`,
      ).join("\n"),
  );

  parts.push(
    "## Country guides (nationalities covered)\n" +
      COUNTRIES.map((c) => {
        const p = COUNTRY_PROFILES[c.slug];
        return `- ${c.name}: route ${p?.route ?? "eef"}${p ? `, ${p.spaces}, calendar: ${p.calendar}` : ""}`;
      }).join("\n"),
  );

  parts.push(
    "## Official platforms\n" +
      Object.values(OFFICIAL_PLATFORMS)
        .map((p) => `- ${p.label} (${p.url}): ${p.note}`)
        .join("\n"),
  );

  parts.push(
    "## Scholarships\n" +
      SCHOLARSHIP_DB.map(
        (s) =>
          `- ${s.name} (${s.provider}) — ${s.amount}, levels ${s.levels.join("/")}, deadline ${s.deadline}. ${s.url}`,
      ).join("\n"),
  );

  parts.push(
    "## Institutions\n" +
      UNIVERSITIES.map(
        (u) => `- ${u.name}, ${u.city} — ${u.type}, ${u.language}, ${u.tuition}. ${u.focus}`,
      ).join("\n"),
  );

  parts.push(
    "## Tools on the site\n" +
      TOOLS.map((t) => `- ${t.title} (/tools#${t.slug}): ${t.description}`).join("\n"),
  );

  parts.push(
    "## Recent updates\n" +
      NEWS.slice(0, 12)
        .map((n) => `- ${n.date} ${n.title}: ${n.summary}`)
        .join("\n"),
  );

  parts.push(
    "## Student services directory\n" +
      SERVICES.map((s) => `- ${s.name}: ${s.description}`).join("\n"),
  );

  parts.push(
    "## Free advisor guidance\n" +
      GUIDANCE_PLANS.map((g) => `- ${g.name} (free): ${g.tagline}`).join("\n") +
      `\nContact email: ${CONTACT_EMAIL}`,
  );

  return parts.join("\n\n");
}
