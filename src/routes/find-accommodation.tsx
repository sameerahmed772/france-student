import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Search, ShieldCheck, Sparkles } from "lucide-react";

import { AccommodationListings } from "@/components/site/AccommodationListings";
import { RoomViewingRequest } from "@/components/site/RoomViewingRequest";
import { CategoryPage } from "@/components/site/CategoryPage";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { routeSeo } from "@/lib/seo";

export const Route = createFileRoute("/find-accommodation")({
  head: () => routeSeo("/find-accommodation"),
  loader: async () => {
    const { data } = await supabase
      .from("accommodation_listings")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(60);
    return { listings: data ?? [] };
  },
  component: Page,
});

function Page() {
  const { listings } = Route.useLoaderData();

  return (
    <CategoryPage slug="housing">
      <section className="mx-auto w-full max-w-6xl px-4 pb-10 pt-4">
        <Card className="overflow-hidden border-brand/20 bg-panel-gradient shadow-lift">
          <CardContent className="grid gap-8 p-6 md:p-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="space-y-3">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">
                New service
              </p>
              <h2 className="text-3xl font-semibold tracking-tight">Find accommodation</h2>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Browse student-friendly rentals with the details that matter most: rent, middleman
                service fees, CAF eligibility, Visale support, minimum stay, address and photos
                added by admins.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <div className="w-full rounded-2xl border border-brand/20 bg-card/80 p-5 shadow-card backdrop-blur">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <ShieldCheck className="size-4 text-brand" /> Built for confident decisions
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl bg-brand-soft/70 p-3">
                    <p className="font-semibold">CAF + Visale</p>
                    <p className="mt-1 text-xs text-muted-foreground">Key eligibility signals</p>
                  </div>
                  <div className="rounded-xl bg-secondary p-3">
                    <p className="font-semibold">Admin curated</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Details checked before publishing
                    </p>
                  </div>
                </div>
                <Button asChild className="mt-4 w-full bg-brand-gradient text-brand-foreground">
                  <a href="#listings">
                    <Search className="size-4" /> Browse listings
                  </a>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section id="listings" className="mx-auto w-full max-w-6xl px-4 pb-14">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-brand">
              <Sparkles className="size-4" /> Curated for students
            </p>
            <h3 className="mt-1 text-2xl font-semibold tracking-tight">Available accommodation</h3>
          </div>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <CheckCircle2 className="size-4 text-success" /> Admin-reviewed details
          </p>
        </div>
        <AccommodationListings listings={listings} />
        <RoomViewingRequest />
      </section>
    </CategoryPage>
  );
}
