# France Student Navigator

Build a professional, production-quality web platform for international students in France. Product positioning: “France for International Students — everything you need to study, live, work and stay in France.” This is intended to become a scalable content + tools + directory platform, not a simple blog.

Design direction: premium modern editorial SaaS aesthetic, trustworthy and welcoming, strong accessibility, excellent mobile experience. Use a restrained navy/indigo + warm off-white palette with subtle gradients, rounded cards, crisp typography, plenty of whitespace, refined icons, tasteful micro-interactions, and no cheesy stock-photo look. Make it feel like a credible France-focused student product. Build responsive desktop/tablet/mobile layouts.

Create the initial information architecture and polished UI for these routes/areas:
- Home
- Study in France
- Country Guides
- Visa & Immigration
- Housing & Domiciliation
- Money & Financial Aid
- CROUS & Student Life
- Healthcare & Social Security
- Documents & Administration
- Jobs & Apprenticeships
- French Language
- City Guides
- Scholarships
- Student News & Updates
- Tools & Calculators
- Help / “I Have a Problem”

Homepage should include: strong hero with headline and search/input (“What do you need help with?”), four primary journey cards (I want to study in France / I have a visa question / I need housing & admin help / I already study in France), country selector, popular guides, latest rule changes/news, a “Your France Student Roadmap” explainer, featured tools, trusted-source strip, and newsletter CTA. Include a clear “Last verified” / “Official source” pattern on informational cards where relevant.

Include a polished global header/nav with search, mega-menu style category access, and clear CTA for “Build my roadmap”. Include footer with all major categories, legal/disclaimer links, source policy, and newsletter signup.

Country Guides page: searchable/filterable cards for countries (start with Bangladesh, India, Nigeria, Cameroon, Morocco, Algeria, Tunisia, Pakistan, China, Vietnam, Indonesia, Brazil, Mexico, USA, Canada, UK) and show a reusable country-guide template concept with: admissions, Campus France/Études en France, visa, documents, financial proof, arrival, first 30 days, common mistakes, official links.

Visa & Immigration page: interactive-style cards for student visa, VLS-TS, ANEF, residence permit renewal, change of address, lost permit, refusal/problem scenarios, post-study routes. Clearly distinguish general information from legal advice. Use date/verification metadata.

Housing page: CROUS, private residence, Visale, DossierFacile, rental process, scams, proof of address, attestation d’hébergement, domiciliation (including free/association concept). Add a “find help near you” directory teaser.

News page: polished timeline/list UI for “what changed?” with categories Immigration, Visa, CAF, CROUS, Universities, Tuition, Housing, Jobs; each item has date, impact badge, who is affected, and official-source link. Use realistic demo data and clearly mark it as sample/demo content rather than claiming live facts.

Tools page: cards for budget calculator, personalized checklist, application timeline, document checker, university finder, scholarship finder, and student roadmap. Build at least a functional front-end budget calculator and a “Build my roadmap” multi-step modal/form that asks nationality, degree, city, arrival date, accommodation status and visa status, then shows a personalized sample action plan. Persist state locally.

Directory/Help area: searchable service directory mockup for associations, food assistance, domiciliation, legal help, healthcare, student support. Add a “I have a problem” grid with scenarios like visa refused, no housing, no guarantor, CAF issue, social security issue, lost residence permit.

Create a reusable content-detail pattern with breadcrumbs, title, summary, “Last verified”, “Official source”, step-by-step sections, checklist cards, warnings, related guides, and source/disclaimer block. Use high-quality placeholder/demo content only; do not fabricate official claims. Mark demo data appropriately.

Technical expectations: TypeScript + Tailwind + shadcn-style components, reusable design tokens, semantic HTML, strong responsive behavior, accessible focus states and contrast, SEO-friendly routing/meta structure, clean component architecture. Avoid overengineering backend now; design the data model/interfaces so real content/database can be added later. Add tasteful animations but keep performance good. Use Lucide icons. Ensure there are no broken links/routes and every nav item lands on a polished page or section. Include an empty-state/search UI where helpful. Do not use external copyrighted imagery; prefer gradients/illustrations/cards/icons.

Name the product something professional and brandable, e.g. “France Student Hub” (use that unless a clearly better polished name emerges).

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://france-student.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b85eaab3-074b-40f1-a40a-43727e349f96).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
