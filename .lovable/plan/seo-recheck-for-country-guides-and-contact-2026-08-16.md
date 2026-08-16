# SEO recheck for /country-guides and /contact

A fresh crawl can be started, but the last stored review (from an older version of the site) still lists three on-page issues that affect these two pages. Rescanning before fixing them would just report the same problems again, so the plan is: fix, then rescan.

## Current stored findings (stale scan, needs re-verification)

1. **Canonical points every page at the homepage** — a sitewide canonical in the root route means `/country-guides` and `/contact` are both declared as duplicates of `/`.
2. **og:url points at the homepage** — social previews for both pages link back to `/`.
3. **Future-dated "verified" stubs** — some guide content carries 2026 verification dates used as trust signals.

## What to change

- Remove the sitewide `canonical` link and the literal `og:url` meta from `src/routes/__root.tsx`.
- Extend `pageMeta` / `routeSeo` in `src/lib/seo.ts` to emit a self-referencing `og:url` and a self-referencing `canonical` link for the route path passed in, using the existing `absoluteUrl` helper from `src/lib/deployment.ts`.
- Update `countrySeo` so each `/country/$slug` page gets its own absolute canonical and `og:url` (it currently emits a relative canonical only).
- Review the verification dates in `src/lib/content.ts` and replace future-dated stubs with real last-reviewed dates.

## Then

Start a fresh SEO review and point to the SEO tab for the results (takes about a minute). The scan covers the whole site, including `/country-guides` and `/contact`; there is no per-page-only crawl mode.

## Note

The Google Search Console finding is separate: no Search Console connection is linked to this project. That can be set up in a follow-up if you want indexing data.

## Technical detail

`head()` merges `meta` by name/property but concatenates `links`, so canonical must live only on leaf routes — hence removing it from `__root.tsx` and adding it inside the `seo.ts` helpers that every route already calls.
