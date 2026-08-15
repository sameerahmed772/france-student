import { useEffect, useState } from "react";
import { BarChart3, BellRing, ClipboardCheck, Handshake } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type GuidanceCase = Database["public"]["Tables"]["guidance_cases"]["Row"];
type Offer = Database["public"]["Tables"]["marketplace_offers"]["Row"];
type SavedSearch = Database["public"]["Tables"]["marketplace_saved_searches"]["Row"];

export function PlatformOperations() {
  const [cases, setCases] = useState<GuidanceCase[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [searches, setSearches] = useState<SavedSearch[]>([]);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState<Record<string, string>>({});

  async function load() {
    setLoading(true);
    const [a, b, c] = await Promise.all([
      supabase.from("guidance_cases").select("*").order("updated_at", { ascending: false }),
      supabase.from("marketplace_offers").select("*").order("created_at", { ascending: false }),
      supabase
        .from("marketplace_saved_searches")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);
    setCases(a.data ?? []);
    setOffers(b.data ?? []);
    setSearches(c.data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function updateCase(item: GuidanceCase, status: string) {
    const { error } = await supabase
      .from("guidance_cases")
      .update({ status, admin_response: reply[item.id] || item.admin_response || null })
      .eq("id", item.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Guidance case updated");
    await load();
  }

  const pendingOffers = offers.filter((item) => item.status === "pending");
  const casesOpen = cases.filter((item) => !["resolved", "closed"].includes(item.status));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { label: "Open guidance cases", value: casesOpen.length, icon: ClipboardCheck },
          { label: "Pending offers", value: pendingOffers.length, icon: Handshake },
          {
            label: "Saved-search alerts",
            value: searches.filter((item) => item.alerts_enabled).length,
            icon: BellRing,
          },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label} className="border-border bg-card shadow-card">
            <CardContent className="flex gap-3 pt-6">
              <Icon className="size-5 text-brand" />
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="text-2xl font-semibold">{value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="border-border bg-card shadow-card">
        <CardHeader>
          <CardTitle>Guidance case queue</CardTitle>
          <CardDescription>
            Reply to student requests and keep progress visible in their account dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading operations…</p>
          ) : cases.length ? (
            cases.map((item) => (
              <div key={item.id} className="rounded-xl border border-border p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{item.subject}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{item.details}</p>
                  </div>
                  <Badge variant="secondary">{item.status}</Badge>
                </div>
                <Textarea
                  className="mt-3"
                  rows={2}
                  value={reply[item.id] ?? item.admin_response ?? ""}
                  onChange={(e) => setReply((rows) => ({ ...rows, [item.id]: e.target.value }))}
                  placeholder="Reply for the student"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => void updateCase(item, "reviewing")}>
                    Mark reviewing
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void updateCase(item, "waiting_for_student")}
                  >
                    Need student reply
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void updateCase(item, "resolved")}
                  >
                    Resolve
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No guidance cases yet.</p>
          )}
        </CardContent>
      </Card>
      <Card className="border-border bg-card shadow-card">
        <CardHeader>
          <CardTitle>Marketplace offer oversight</CardTitle>
          <CardDescription>
            Offers are visible to admin before a seller requests final deal processing.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {offers.length ? (
            offers.slice(0, 20).map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm"
              >
                <div>
                  <p className="font-medium">{item.amount_eur} EUR offer</p>
                  <p className="text-xs text-muted-foreground">
                    Listing {item.listing_id} · expires{" "}
                    {new Date(item.expires_at).toLocaleString("en-GB")}
                  </p>
                </div>
                <Badge variant={item.status === "accepted" ? "default" : "secondary"}>
                  {item.status}
                </Badge>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No offers yet.</p>
          )}
        </CardContent>
      </Card>
      <Card className="border-border bg-panel-gradient shadow-card">
        <CardContent className="flex items-center gap-3 p-5">
          <BarChart3 className="size-6 text-brand" />
          <p className="text-sm">
            Marketplace conversion signals are now available through offers, completed deals, saved
            searches and listing view counts. Connect a production analytics provider before
            treating visitor figures as financial reporting.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
