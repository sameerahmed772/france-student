import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHero } from "@/components/site/PageHero";
import { Section } from "@/components/site/primitives";
import { absoluteUrl, getCanonicalUrl } from "@/lib/deployment";
import { CITIES } from "@/lib/content";
import { routeSeo } from "@/lib/seo";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Listing = Database["public"]["Tables"]["marketplace_listings"]["Row"];

export const Route = createFileRoute("/marketplace/city/$city")({
  head: ({ params }) => ({
    ...routeSeo("/marketplace"),
    meta: [
      ...routeSeo("/marketplace").meta,
      { title: `${params.city} marketplace listings | France Student Hub` },
      {
        name: "description",
        content: `Find student items and housing listings in ${params.city} with region, price and availability filters.`,
      },
    ],
    links: [{ rel: "canonical", href: getCanonicalUrl(`/marketplace/city/${params.city}`) }],
  }),
  loader: async ({ params }): Promise<{ city: string; listings: Listing[] }> => {
    const city = decodeURIComponent(params.city);
    const { data } = await supabase
      .from("marketplace_listings")
      .select(
        "id, created_at, updated_at, seller_id, listing_type, title, title_fr, description, description_fr, category, condition, city, region, price_eur, agency_fee_eur, is_housing, caf_eligible, visale_accepted, domicile_provided, minimum_stay_months, images, is_active, approved, availability_status, boost_level, boost_expires_at, boost_requested_at, view_count, boost_note, admin_notes",
      )
      .eq("approved", true)
      .eq("is_active", true)
      .ilike("city", city)
      .order("created_at", { ascending: false });
    return { city, listings: (data as Listing[]) ?? [] };
  },
  component: CityPage,
});

function CityPage() {
  const { city: encodedCity } = Route.useParams();
  const city = decodeURIComponent(encodedCity);
  const [listings, setListings] = useState<Listing[]>([]);
  useEffect(() => {
    void (async () => {
      const { data } = await supabase
        .from("marketplace_listings")
        .select(
          "id, created_at, updated_at, seller_id, listing_type, title, title_fr, description, description_fr, category, condition, city, region, price_eur, agency_fee_eur, is_housing, caf_eligible, visale_accepted, domicile_provided, minimum_stay_months, images, is_active, approved, availability_status, boost_level, boost_expires_at, boost_requested_at, boost_note, admin_notes, view_count",
        )
        .eq("approved", true)
        .eq("is_active", true)
        .ilike("city", city)
        .order("created_at", { ascending: false });
      setListings(data ?? []);
    })();
  }, [city]);
  const guide = CITIES.find((entry) => entry.name.toLowerCase() === city.toLowerCase());

  return (
    <>
      <PageHero
        eyebrow="Marketplace"
        title={`${city} listings`}
        summary={`Browse student marketplace listings and housing in ${city}.`}
        crumbs={[{ label: "Marketplace", to: "/marketplace" }, { label: city }]}
      />
      <Section>
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="grid gap-4 md:grid-cols-2">
            {listings.length ? (
              listings.map((listing) => (
                <Card key={listing.id} className="border-border bg-card shadow-card">
                  <CardHeader>
                    <CardTitle className="text-base">{listing.title}</CardTitle>
                    <p className="text-xs text-muted-foreground">
                      {listing.region} · {listing.price_eur} EUR
                    </p>
                  </CardHeader>
                  <CardContent>
                    <p className="line-clamp-3 text-sm text-muted-foreground">
                      {listing.description}
                    </p>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="border-border bg-card shadow-card md:col-span-2">
                <CardContent className="p-6 text-sm text-muted-foreground">
                  No active listings here yet. Try the{" "}
                  <Link to="/marketplace" className="underline">
                    main marketplace
                  </Link>
                  .
                </CardContent>
              </Card>
            )}
          </div>
          <Card className="border-border bg-panel-gradient shadow-card">
            <CardHeader>
              <CardTitle className="text-lg">City snapshot</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>{guide?.note ?? "City guide data will be expanded over time."}</p>
              {guide ? (
                <p className="text-muted-foreground">
                  Rent: {guide.rent} · Budget: {guide.monthlyBudget} · Students: {guide.students}
                </p>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </Section>
    </>
  );
}
