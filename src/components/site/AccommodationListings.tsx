import { useMemo, useState } from "react";
import { Building2, Camera, Clock3, MapPin, ShieldCheck, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Database } from "@/integrations/supabase/types";

export type AccommodationRow = Database["public"]["Tables"]["accommodation_listings"]["Row"] & {
  intake: string;
};

function money(value: number | null | undefined) {
  if (typeof value !== "number") return "N/A";
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function AccommodationListings({ listings }: { listings: AccommodationRow[] }) {
  const [intake, setIntake] = useState("all");
  const filteredListings = useMemo(
    () => listings.filter((listing) => intake === "all" || listing.intake === intake),
    [intake, listings],
  );
  if (listings.length === 0) {
    return (
      <Card className="border-border bg-card shadow-card">
        <CardContent className="p-8 text-sm text-muted-foreground">
          No accommodation listings have been published yet. Admins can add rentals from the
          dashboard.
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-card">
        <p className="text-sm font-medium">Find your intake</p>
        <select
          value={intake}
          onChange={(e) => setIntake(e.target.value)}
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="all">All intakes / Toutes</option>
          <option value="september">September / Septembre</option>
          <option value="february">February / Février</option>
        </select>
      </div>
      {filteredListings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          No listings match this intake.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredListings.map((listing) => (
            <Card
              key={listing.id}
              className="group overflow-hidden border-border bg-card shadow-card card-hover"
            >
              <div className="aspect-[16/10] bg-muted">
                {listing.image_urls[0] ? (
                  <img
                    src={listing.image_urls[0]}
                    alt={listing.title}
                    width={640}
                    height={400}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    <Camera className="size-8" />
                  </div>
                )}
              </div>
              <CardContent className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold">{listing.title}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                      <MapPin className="size-4" />
                      {listing.city}, {listing.region}
                    </p>
                  </div>
                  <Badge variant="secondary" className="shrink-0">
                    {money(listing.price_eur)}
                  </Badge>
                </div>

                <p className="text-sm leading-relaxed text-muted-foreground">
                  {listing.description}
                </p>

                <div className="flex flex-wrap gap-2 text-xs">
                  {listing.caf_eligible ? (
                    <Badge className="bg-success/15 text-success">CAF eligible</Badge>
                  ) : (
                    <Badge variant="outline">CAF not confirmed</Badge>
                  )}
                  {listing.domicile_provided ? (
                    <Badge className="bg-brand-soft text-brand">Domicile provided</Badge>
                  ) : (
                    <Badge variant="outline">No domicile</Badge>
                  )}
                  {listing.visale_accepted ? (
                    <Badge className="bg-brand-soft text-brand">Visale accepted</Badge>
                  ) : (
                    <Badge variant="outline">Ask about guarantor</Badge>
                  )}
                  <Badge variant="outline">
                    <Clock3 className="mr-1 size-3.5" />
                    Min {listing.minimum_stay_months} month
                    {listing.minimum_stay_months > 1 ? "s" : ""}
                  </Badge>
                  <Badge variant="outline">
                    {listing.intake === "february" ? "February / Février" : "September / Septembre"}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm">
                  <p className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Middleman service fee</span>
                    <span className="font-medium">
                      {listing.agency_fee_eur == null
                        ? "Not listed"
                        : `${money(listing.agency_fee_eur)} · seller paid`}
                    </span>
                  </p>
                  <p className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Location</span>
                    <span className="max-w-[65%] text-right font-medium">
                      {listing.city}, {listing.region}
                    </span>
                  </p>
                  {listing.website_url ? (
                    <p className="flex items-center justify-between gap-3">
                      <span className="text-muted-foreground">Website</span>
                      <a
                        href={listing.website_url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-brand underline-offset-4 hover:underline"
                      >
                        Open listing
                      </a>
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-2">
                  {listing.amenities.slice(0, 4).map((amenity) => (
                    <Badge key={amenity} variant="secondary">
                      {amenity}
                    </Badge>
                  ))}
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Building2 className="size-3.5" />
                  {listing.contact_name || "Managed by admin"}
                </div>
                {listing.caf_eligible || listing.visale_accepted ? (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <ShieldCheck className="size-3.5" />
                    Good fit for students needing help with deposits or housing aid
                  </div>
                ) : null}
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Sparkles className="size-3.5" />
                  Exact address and contact details are shared after an admin-managed introduction.
                  Charges may apply.
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
