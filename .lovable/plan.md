# Platform Overhaul: France Student Hub

Transform the platform into an industry-defining, production-grade flagship product with a focus on premium UX, security, and scalability.

## 1. Unified Luxury Design System
- Overhaul `src/styles.css` with a cohesive, premium visual language (typography, colors, motion).
- Refactor `src/components/ui/` components to use the new design tokens and incorporate micro-animations.
- Implement a consistent "Glassmorphism 2.0" aesthetic across all cards, modals, and navigation.
- Add advanced motion design using Framer Motion or CSS transitions for page and state changes.

## 2. Elite User Command Center
- Transform `src/routes/_authenticated/account.tsx` and `src/components/account/StudentDashboard.tsx` into a high-utility dashboard.
- Features:
  - Personalized roadmap (Visa, Housing, Enrollment).
  - Intelligent document storage & checklist.
  - "Recently Viewed" and "Saved Guides".
  - Activity feed of marketplace interactions and news.
  - Smart onboarding for new students.

## 3. Executive Admin Command Center
- Consolidate all admin views (`AdminUsers`, `SupportTicketsAdmin`, `PlatformOperations`, `MarketplaceAdmin`) into a unified "Admin Hub".
- Implement:
  - KPI Dashboard (Active Users, Marketplace Volume, Support Volume).
  - Advanced search and bulk actions for user and listing management.
  - Audit logs visualization.
  - Live moderation queue.

## 4. High-Value Product Features
- **Intelligent University/Scholarship Matching**: Based on user profile (nationality, field of study).
- **Personalized "Arrival Roadmap"**: A dynamic timeline that adjusts based on the student's entry date.
- **Marketplace Enhancements**: Trust signals (verified badges), advanced filtering (distance, campus proximity).
- **AI-Powered "Ask an Advisor"**: Enhanced `AIChat` with deeper knowledge base and personalized context.

## 5. Security & Engineering Hardening
- Audit all RLS policies for `marketplace_listings`, `auth_activity`, and `user_roles`.
- Implement robust error handling and observability using `src/lib/error-capture.ts`.
- Ensure all forms have validation (Zod) and feedback (Toasts).
- Verify accessibility (WCAG) across all new components.

## 6. Premium SEO & Performance
- Automate sitemap updates.
- Optimize image delivery with responsive variants.
- Implement structured data (JSON-LD) for all guides, cities, and listings.
- Ensure 100/100 Lighthouse scores on critical paths.

## Technical Tasks
- [ ] Refactor `src/styles.css` and `src/components/ui/` for Luxury Design System.
- [ ] Build `src/components/account/UserCommandCenter.tsx`.
- [ ] Build `src/components/admin/AdminExecutiveHub.tsx`.
- [ ] Enhance `src/lib/country-guides.ts` with scholarship matching logic.
- [ ] Implement advanced motion transitions in `src/routes/__root.tsx`.
- [ ] Global audit of RLS and server functions.
