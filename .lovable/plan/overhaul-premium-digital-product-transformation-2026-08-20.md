# Overhaul: Premium Digital Product Transformation

Transform "France Student Hub" into a flagship professional platform for international students.

## 1. Design System Refinement
Strengthen the Navy/Indigo editorial identity with tighter component consistency and luxury interactions.

- **Unified Tokens:** Audit and align OKLCH color tokens across all complex components.
- **Glassmorphism:** Apply consistent glass effects to headers, floating elements (AIChat), and card overlays.
- **Motion:** Add stagger animations to all grid layouts (Country Guides, Tools, Marketplace).

## 2. Information Architecture & UX
Elevate user journeys from "browsing links" to "phased action".

- **Command Center:** Enhance `StudentCommandCenter.tsx` to serve as the authenticated home, integrating roadmap progress with marketplace activity.
- **Unified Search:** Merge the search functionality into a single premium `Cmd+K` experience across the whole site.
- **Onboarding:** Create a guided onboarding flow for new accounts that populates the roadmap immediately.

## 3. Marketplace & Tools Optimization
Polish the core utilities to ensure production reliability and premium feel.

- **Marketplace:** Implement real-time filtering (already hooked but needs UI polish) and improved skeleton states.
- **Budget Calculator:** Add "Share/Export" functionality and more granular cost data (e.g., student residence breakdown).
- **AIChat:** Refine the "uncertainty" UI and source citation layout for better readability.

## 4. Technical SEO & Performance
- **Dynamic SEO:** Ensure `pageMeta` is correctly applied to all 20+ routes, specifically the dynamic `country.$country.tsx`.
- **Image Optimization:** Enforce strict aspect ratios and lazy loading for marketplace assets.
- **Accessibility:** Conduct a keyboard navigation audit on complex widgets like the `RoadmapDialog`.

## 5. Security Hardening
- **RLS Reinforcement:** Final check on `marketplace_listings` and `internal_admin_notes` policies.
- **Input Validation:** Strengthen Zod schemas for all `createServerFn` handlers.

## 6. Content & Copy
- **Editorial Polish:** Replace any remaining generic descriptions with specific, high-value advice.
- **Legal Compliance:** Ensure GDPR controls (ThemeToggle, Newsletter) are clearly surfaced.

## Technical Details
- **Stack:** React 19, TanStack Start, Tailwind CSS v4, Supabase.
- **Architecture:** Move server-side logic to `.functions.ts` files. Use `useSuspenseQuery` for all data loading.
