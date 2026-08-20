# Luxury Marketplace Overhaul & Executive Command Center

Rewrite and expand the marketplace into a production-grade flagship with elite security, luxury design, and modular architecture.

## 1. Security & Backend Hardening
- **Staff Intelligence Isolation**: Create `internal_admin_notes` table for admin-only investigation notes across marketplace entities (listings, profiles, reports) with restricted RLS.
- **Economic Protection**: Implement `tr_lock_listing_boost` (PostgreSQL trigger) to prevent unauthorized manual modification of `boost_level` on the `marketplace_listings` table.
- **Audit Logging**: Secure `auth_activity` to prevent spoofing and resolve Supabase linter warnings.
- **Grant Revocation**: Explicitly revoke `EXECUTE` on sensitive security-definer functions for non-service roles.

## 2. Luxury Design System & UI/UX
- **Visual Overhaul**: Update `src/styles.css` with ambient radial glows, glassmorphism tokens, and ultra-high-contrast OKLCH palettes for "agency premium" aesthetic.
- **Micro-Animations**: Add spring-based hover effects, layout transitions, and interactive skeleton shimmers for marketplace loading states.
- **Cmd+K Command Bar**: Implement a unified keyboard search shortcut (`src/hooks/useListingShortcuts.ts`) and integrate it into the global marketplace search.

## 3. Modular High-Converting Marketplace
- **Refactor Monolith**: Break down `src/routes/marketplace.tsx` into modular sub-components:
  - `ListingGrid`: Enhanced with interactive skeletons.
  - `TypeSwitcher`: Luxury tab system for Sell/Housing toggle.
  - `CategoryCarousel`: Smooth scrolling category pills.
- **Optimistic Real-time**: Fully integrate `useRealtimeMessages.ts` for instant, low-latency buyer-seller communication with Supabase Realtime.
- **Elite Listing UI**: Enhance `ListingDetail.tsx` with high-resolution lightbox gallery, localized French/English date formatting, and trust markers.

## 4. Executive Command Center
- **KPI Engine**: Rebuild `MarketplaceAdmin.tsx` KPI board with live metrics for Listings, Reports, Pending Sellers, and Revenue.
- **Moderation Queues**: Implement multi-tab moderation flows for Listings (approval/rejection), Sellers (verification), and Boost Requests.
- **Audit Trails**: Add inline staff notes to every moderation card to track investigation history.

## Technical Details
- **Architecture**: TanStack Start v1 (React 19) + Supabase RLS/Triggers.
- **Styling**: Tailwind CSS v4 + OKLCH color tokens + Lucide icons.
- **Security**: PostgreSQL triggers for immutability; isolated schema for staff notes.
- **Real-time**: Supabase Broadcast/Presence for marketplace messaging.
