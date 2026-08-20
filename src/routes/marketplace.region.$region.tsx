import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHero } from "@/components/site/PageHero";
import { Section } from "@/components/site/primitives";
import { absoluteUrl, getCanonicalUrl } from "@/lib/deployment";
import { CITIES } from "@/lib/content";
import { routeSeo } from "@/lib/seo";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Listing = Database["public"]["Tables"]["marketplace_listings"]["Row"];

export const Route = createFileRoute("/marketplace/region/$region")({
  head: ({ params }) => ({
    ...routeSeo("/marketplace"),
    meta: [
      ...routeSeo("/marketplace").meta,
      {
        title: `${params.region} marketplace listings | France Student Hub`,
      },
      {
        name: "description",
        content: `Browse student marketplace listings and housing in ${params.region}.`,
      },
      { property: "og:type", content: "article" },
    ],
    links: [{ rel: "canonical", href: getCanonicalUrl(`/marketplace/region/${params.region}`) }],
  }),
  loader: async ({ params }): Promise<{ region: string; listings: Listing[] }> => {
    const region = decodeURIComponent(params.region);
    const { data } = await supabase
      .from("marketplace_listings")
      .select(
        "id, created_at, updated_at, seller_id, listing_type, title, title_fr, description, description_fr, category, condition, city, region, price_eur, agency_fee_eur, is_housing, caf_eligible, visale_accepted, domicile_provided, minimum_stay_months, images, is_active, approved, availability_status, boost_level, boost_expires_at, boost_requested_at, view_count, boost_note, admin_notes",
      )
      .eq("approved", true)
      .eq("is_active", true)
      .eq("region", region)
      .order("created_at", { ascending: false });
    return { region, listings: (data as Listing[]) ?? [] };
  },
  component: RegionPage,
});

function RegionPage() {
  const { region: encodedRegion } = Route.useParams();
  const region = decodeURIComponent(encodedRegion);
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
        .eq("region", region)
        .order("created_at", { ascending: false });
      setListings(data ?? []);
    })();
  }, [region]);
  const cities = CITIES.filter((city) => city.region === region).slice(0, 6);

  return (
    <>
      <PageHero
        eyebrow="Marketplace"
        title={`${region} listings`}
        summary={`Region-focused browsing page for student items and housing in ${region}.`}
        crumbs={[{ label: "Marketplace", to: "/marketplace" }, { label: region }]}
      />
      <Section>
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="grid gap-4 md:grid-cols-2">
            {listings.length ? (
              listings.map((listing) => (
                <Card key={listing.id} className="border-border bg-card shadow-card">
                  <CardHeader>
                    <CardTitle className="text-base">{listing.title}</CardTitle>
                    <p className="text-xs text-muted-foreground">
                      {listing.city} · {listing.price_eur} EUR
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="line-clamp-3 text-sm text-muted-foreground">
                      {listing.description}
                    </p>
                    <Badge variant="secondary">{listing.listing_type}</Badge>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="border-border bg-card shadow-card md:col-span-2">
                <CardContent className="p-6 text-sm text-muted-foreground">
                  No listings yet in this region. Browse the main{" "}
                  <Link to="/marketplace" className="underline">
                    marketplace
                  </Link>
                  .
                </CardContent>
              </Card>
            )}
          </div>
          <Card className="border-border bg-panel-gradient shadow-card">
            <CardHeader>
              <CardTitle className="text-lg">Cities in this region</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {cities.map((city) => (
                <div
                  key={city.name}
                  className="rounded-xl border border-border bg-card p-3 text-sm"
                >
                  <p className="font-medium">{city.name}</p>
                  <p className="text-muted-foreground">
                    {city.rent} rent · {city.housingPressure}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </Section>
    </>
  );
}
