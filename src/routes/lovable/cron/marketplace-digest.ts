import { createFileRoute } from "@tanstack/react-router";

import { supabaseAdmin } from "@/integrations/supabase/client.server";

type Listing = {
  id: string;
  title: string;
  city: string;
  region: string | null;
  price_eur: number;
  listing_type: "sell" | "housing";
  condition: string | null;
  created_at: string;
};

type SavedSearch = {
  id: string;
  user_id: string;
  name: string;
  query: string;
  listing_type: "all" | "sell" | "housing";
  city: string | null;
  min_price_eur: number | null;
  max_price_eur: number | null;
  filters: Record<string, unknown> | null;
  alerts_enabled: boolean;
  created_at: string;
};

function matchesSearch(listing: Listing, search: SavedSearch) {
  const term = search.query.trim().toLowerCase();
  const matchesQuery =
    !term ||
    [listing.title, listing.city, listing.region ?? ""].some((value) =>
      value.toLowerCase().includes(term),
    );
  const matchesType = search.listing_type === "all" || listing.listing_type === search.listing_type;
  const matchesCity =
    !search.city || listing.city.toLowerCase().includes(search.city.toLowerCase());
  const min = search.min_price_eur ?? 0;
  const max = search.max_price_eur ?? Number.POSITIVE_INFINITY;
  const matchesPrice = listing.price_eur >= min && listing.price_eur <= max;
  const condition =
    typeof search.filters?.["condition"] === "string" ? search.filters["condition"] : "all";
  const matchesCondition = condition === "all" || listing.condition === condition;

  return matchesQuery && matchesType && matchesCity && matchesPrice && matchesCondition;
}

function buildSummary(search: SavedSearch, listings: Listing[]) {
  const lines = listings.slice(0, 5).map((listing) => {
    return `- ${listing.title} (${listing.city}, ${listing.region ?? "region not set"}) - ${
      listing.price_eur
    } EUR`;
  });
  return [
    `Saved search: ${search.name}`,
    `Matches found: ${listings.length}`,
    "",
    ...lines,
    "",
    "Open the marketplace to review them.",
  ].join("\n");
}

export const Route = createFileRoute("/lovable/cron/marketplace-digest")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["MARKETPLACE_DIGEST_SECRET"];
        if (!secret) {
          return Response.json({ error: "Digest secret is not configured" }, { status: 503 });
        }

        const authHeader = request.headers.get("authorization");
        if (authHeader !== `Bearer ${secret}`) {
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const now = new Date();
        const windowEnd = now.toISOString();
        const windowStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

        const [searchesResult, listingsResult] = await Promise.all([
          supabaseAdmin.from("marketplace_saved_searches").select("*").eq("alerts_enabled", true),
          supabaseAdmin
            .from("marketplace_listings")
            .select("id, title, city, region, price_eur, listing_type, condition, created_at")
            .eq("approved", true)
            .eq("is_active", true)
            .gte("created_at", windowStart)
            .order("created_at", { ascending: false }),
        ]);

        if (searchesResult.error) {
          return Response.json({ error: searchesResult.error.message }, { status: 500 });
        }
        if (listingsResult.error) {
          return Response.json({ error: listingsResult.error.message }, { status: 500 });
        }

        const searches = (searchesResult.data ?? []) as SavedSearch[];
        const listings = (listingsResult.data ?? []) as Listing[];
        const digestByUser = new Map<string, { search: SavedSearch; listings: Listing[] }[]>();

        searches.forEach((search) => {
          const matches = listings.filter((listing) => matchesSearch(listing, search));
          if (!matches.length) return;
          const bucket = digestByUser.get(search.user_id) ?? [];
          bucket.push({ search, listings: matches });
          digestByUser.set(search.user_id, bucket);
        });

        const users = [...digestByUser.keys()];
        const totalMatches = [...digestByUser.values()].reduce(
          (sum, entries) =>
            sum + entries.reduce((entrySum, entry) => entrySum + entry.listings.length, 0),
          0,
        );

        let totalSent = 0;
        for (const [userId, entries] of digestByUser.entries()) {
          const summary = entries
            .map((entry) => buildSummary(entry.search, entry.listings))
            .join("\n\n---\n\n");

          const { error } = await supabaseAdmin.from("marketplace_notifications").insert({
            user_id: userId,
            type: "digest",
            title: "Your marketplace digest is ready",
            body: summary.slice(0, 4000),
            link: "/marketplace",
          });
          if (error) {
            return Response.json({ error: error.message }, { status: 500 });
          }
          totalSent += 1;
        }

        const { error: runError } = await supabaseAdmin.from("marketplace_digest_runs").insert({
          window_start: windowStart,
          window_end: windowEnd,
          total_searches: searches.length,
          total_matches: totalMatches,
          total_recipients: users.length,
          status: "completed",
        });
        if (runError) {
          return Response.json({ error: runError.message }, { status: 500 });
        }

        return Response.json({
          ok: true,
          total_searches: searches.length,
          total_matches: totalMatches,
          total_recipients: users.length,
          notifications_created: totalSent,
          email_hint: "Connect your mail provider to forward these digest summaries as emails.",
        });
      },
    },
  },
});
