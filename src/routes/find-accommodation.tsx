import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";

import { AccommodationListings } from "@/components/site/AccommodationListings";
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
      .order("created_at", { ascending: false });
    return { listings: data ?? [] };
  },
  component: Page,
});

function Page() {
  const { listings } = Route.useLoaderData();

  return (
    <CategoryPage slug="housing">
      <section className="mx-auto w-full max-w-6xl px-4 pb-10">
        <Card className="border-border bg-panel-gradient shadow-card">
          <CardContent className="grid gap-6 p-6 md:p-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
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
              <Button asChild className="bg-brand-gradient text-brand-foreground">
                <a href="#listings">
                  <Search className="size-4" />
                  Browse listings
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      <section id="listings" className="mx-auto w-full max-w-6xl px-4 pb-14">
        <AccommodationListings listings={listings} />
      </section>
    </CategoryPage>
  );
}
