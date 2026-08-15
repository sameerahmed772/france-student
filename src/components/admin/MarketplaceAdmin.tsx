import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, RefreshCw, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Listing = Database["public"]["Tables"]["marketplace_listings"]["Row"];
type Report = Database["public"]["Tables"]["marketplace_reports"]["Row"];
type Profile = Database["public"]["Tables"]["marketplace_profiles"]["Row"];
type Message = Database["public"]["Tables"]["marketplace_messages"]["Row"];
type Deal = Database["public"]["Tables"]["marketplace_deals"]["Row"];
type BoostRequest = Database["public"]["Tables"]["marketplace_boost_requests"]["Row"];

const BOOST_PACKAGES = {
  standard: { label: "Standard", fee: 15, days: 3 },
  featured: { label: "Featured", fee: 30, days: 7 },
  premium: { label: "Premium", fee: 60, days: 14 },
} as const;

export function MarketplaceAdmin() {
  const [loading, setLoading] = useState(true);
  const [listings, setListings] = useState<Listing[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [boostRequests, setBoostRequests] = useState<BoostRequest[]>([]);
  const adminAlerts = reports.filter(
    (report) =>
      report.reason.toLowerCase().includes("admin call") ||
      report.reason.toLowerCase().includes("finalize the deal"),
  );

  async function load() {
    setLoading(true);
    const [a, b, c, d, e, f] = await Promise.all([
      supabase.from("marketplace_listings").select("*").order("created_at", { ascending: false }),
      supabase.from("marketplace_reports").select("*").order("created_at", { ascending: false }),
      supabase.from("marketplace_profiles").select("*").order("updated_at", { ascending: false }),
      supabase.from("marketplace_messages").select("*").order("created_at", { ascending: false }),
      supabase.from("marketplace_deals").select("*").order("closed_at", { ascending: false }),
      supabase
        .from("marketplace_boost_requests")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);
    setListings((a.data as Listing[]) ?? []);
    setReports((b.data as Report[]) ?? []);
    setProfiles((c.data as Profile[]) ?? []);
    setMessages((d.data as Message[]) ?? []);
    setDeals((e.data as Deal[]) ?? []);
    setBoostRequests((f.data as BoostRequest[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function approve(id: string) {
    const { error } = await supabase
      .from("marketplace_listings")
      .update({ approved: true })
      .eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Listing approved");
    void load();
  }

  async function removeListing(id: string) {
    const { error } = await supabase.from("marketplace_listings").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Listing deleted");
    void load();
  }

  async function verify(userId: string) {
    const { error } = await supabase
      .from("marketplace_profiles")
      .update({ verified: true, verification_status: "approved" })
      .eq("user_id", userId);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Seller verified");
    void load();
  }

  async function setBanned(profile: Profile, banned: boolean) {
    const { error } = await supabase
      .from("marketplace_profiles")
      .update({ banned, verification_status: banned ? "banned" : "approved" })
      .eq("user_id", profile.user_id);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (banned) {
      const { error: listingError } = await supabase
        .from("marketplace_listings")
        .update({ is_active: false })
        .eq("seller_id", profile.user_id);
      if (listingError) {
        toast.error(listingError.message);
        return;
      }
    }
    toast.success(banned ? "User banned from marketplace" : "User unbanned");
    void load();
  }

  async function closeDeal(listing: Listing) {
    const entered = window.prompt(
      `Final price for “${listing.title}” in EUR`,
      String(listing.price_eur),
    );
    if (entered === null) return;
    const finalPrice = Math.round(Number(entered));
    if (!Number.isFinite(finalPrice) || finalPrice < 0) {
      toast.error("Enter a valid final price.");
      return;
    }
    const fee = listing.is_housing ? 50 : Math.round(finalPrice * 0.025);
    const { error } = await supabase.from("marketplace_deals").insert({
      listing_id: listing.id,
      seller_id: listing.seller_id,
      deal_type: listing.is_housing ? "housing" : "sell",
      final_price_eur: finalPrice,
      service_fee_eur: fee,
      notes: "Recorded by admin after finalization request",
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    const { error: listingError } = await supabase
      .from("marketplace_listings")
      .update({ availability_status: listing.is_housing ? "rented" : "sold", is_active: false })
      .eq("id", listing.id);
    if (listingError) {
      toast.error(listingError.message);
      return;
    }
    toast.success(`Deal closed. Admin earnings recorded: ${fee} EUR.`);
    void load();
  }

  async function applyBoost(request: BoostRequest, packageKey: keyof typeof BOOST_PACKAGES) {
    const pkg = BOOST_PACKAGES[packageKey];
    const endsAt = new Date(Date.now() + pkg.days * 24 * 60 * 60 * 1000).toISOString();
    const { error } = await supabase
      .from("marketplace_boost_requests")
      .update({
        status: "active",
        admin_id: null,
        admin_note: `Applied ${pkg.label} boost`,
        applied_package: packageKey,
        applied_fee_eur: pkg.fee,
        starts_at: new Date().toISOString(),
        ends_at: endsAt,
      })
      .eq("id", request.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    const { error: listingError } = await supabase
      .from("marketplace_listings")
      .update({
        boost_level: packageKey,
        boost_expires_at: endsAt,
        boost_requested_at: request.created_at,
        boost_note: request.request_note,
      })
      .eq("id", request.listing_id);
    if (listingError) {
      toast.error(listingError.message);
      return;
    }
    toast.success(`${pkg.label} boost activated`);
    void load();
  }

  async function rejectBoost(request: BoostRequest) {
    const { error } = await supabase
      .from("marketplace_boost_requests")
      .update({
        status: "rejected",
        admin_note: "Boost request rejected by admin",
      })
      .eq("id", request.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Boost request rejected");
    void load();
  }

  const closedDeals = deals.filter((deal) => deal.status === "closed");
  const earnings = closedDeals.reduce((sum, deal) => sum + deal.service_fee_eur, 0);
  const closedSales = closedDeals.reduce((sum, deal) => sum + deal.final_price_eur, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Marketplace operations</h2>
          <p className="text-sm text-muted-foreground">
            Moderate listings, verify sellers and record completed deals.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
          <RefreshCw className={loading ? "size-4 animate-spin" : "size-4"} /> Refresh
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-5">
        <Card className="border-border bg-card shadow-card">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Listings</p>
            <p className="mt-1 text-2xl font-semibold">{listings.length}</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card shadow-card">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Reports</p>
            <p className="mt-1 text-2xl font-semibold">{reports.length}</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card shadow-card">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Pending sellers</p>
            <p className="mt-1 text-2xl font-semibold">
              {profiles.filter((p) => !p.verified).length}
            </p>
          </CardContent>
        </Card>
        <Card className="border-emerald-500/30 bg-emerald-500/5 shadow-card">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Closed deals</p>
            <p className="mt-1 text-2xl font-semibold">{closedDeals.length}</p>
          </CardContent>
        </Card>
        <Card className="border-amber-500/30 bg-amber-500/5 shadow-card">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Admin earnings</p>
            <p className="mt-1 text-2xl font-semibold">{earnings} EUR</p>
            <p className="mt-1 text-xs text-muted-foreground">Sales recorded: {closedSales} EUR</p>
          </CardContent>
        </Card>
      </div>
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading marketplace moderation…</p>
      ) : null}
      <Card className="border-border bg-card shadow-card">
        <CardHeader>
          <CardTitle className="text-lg">Seller verification</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {profiles.map((profile) => (
            <div
              key={profile.user_id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3"
            >
              <div>
                <p className="font-medium">{profile.display_name}</p>
                <p className="text-xs text-muted-foreground">
                  {profile.banned ? "Banned" : profile.verification_status}
                  {profile.phone ? ` · ${profile.phone}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => verify(profile.user_id)}
                  disabled={profile.verified || profile.banned}
                >
                  <ShieldCheck className="size-4" /> {profile.verified ? "Verified" : "Verify"}
                </Button>
                <Button
                  size="sm"
                  variant={profile.banned ? "default" : "destructive"}
                  onClick={() => void setBanned(profile, !profile.banned)}
                >
                  {profile.banned ? "Unban" : "Ban user"}
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card className="border-border bg-card shadow-card">
        <CardHeader>
          <CardTitle className="text-lg">Pending listings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {listings.map((listing) => (
            <div key={listing.id} className="rounded-xl border border-border p-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{listing.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {listing.category} · {listing.city} · {listing.price_eur} EUR
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => approve(listing.id)}
                    disabled={listing.approved}
                  >
                    Approve
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => void closeDeal(listing)}>
                    <CheckCircle2 className="size-4" /> Close deal
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => removeListing(listing.id)}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card className="border-border bg-card shadow-card">
        <CardHeader>
          <CardTitle className="text-lg">Closed deal ledger</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {closedDeals.length ? (
            closedDeals.map((deal) => (
              <div
                key={deal.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm"
              >
                <div>
                  <p className="font-medium">
                    {deal.deal_type === "housing" ? "Housing rental" : "Item sale"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(deal.closed_at).toLocaleString("en-GB")} · Listing {deal.listing_id}
                  </p>
                </div>
                <div className="text-right">
                  <p>{deal.final_price_eur} EUR final price</p>
                  <p className="font-semibold text-emerald-700">
                    + {deal.service_fee_eur} EUR earnings
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No closed deals recorded yet.</p>
          )}
        </CardContent>
      </Card>
      <Card className="border-border bg-card shadow-card">
        <CardHeader>
          <CardTitle className="text-lg">Reports</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {reports.map((report) => (
            <div key={report.id} className="rounded-xl border border-border p-3 text-sm">
              <p className="font-medium">{report.reason}</p>
              <p className="text-muted-foreground">{report.details ?? "No details provided"}</p>
              <Badge variant="secondary" className="mt-2">
                {report.status}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card className="border-border bg-card shadow-card">
        <CardHeader>
          <CardTitle className="text-lg">Boost requests</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {boostRequests.length ? (
            boostRequests.map((request) => (
              <div key={request.id} className="rounded-xl border border-border p-3 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">Listing {request.listing_id}</p>
                    <p className="text-muted-foreground">
                      Budget {request.budget_eur} EUR · {request.package_key}
                    </p>
                    <p className="text-muted-foreground">
                      Status: {request.status}
                      {request.request_note ? ` · ${request.request_note}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void applyBoost(request, "standard")}
                      disabled={request.status === "active"}
                    >
                      Standard
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void applyBoost(request, "featured")}
                      disabled={request.status === "active"}
                    >
                      Featured
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void applyBoost(request, "premium")}
                      disabled={request.status === "active"}
                    >
                      Premium
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => void rejectBoost(request)}
                      disabled={request.status === "rejected"}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No boost requests yet.</p>
          )}
        </CardContent>
      </Card>
      <Card className="border-border bg-card shadow-card">
        <CardHeader>
          <CardTitle className="text-lg">Admin alerts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {adminAlerts.length ? (
            adminAlerts.map((alert) => (
              <div
                key={alert.id}
                className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm"
              >
                <p className="font-medium">Finalize deal request</p>
                <p className="text-muted-foreground">{alert.details ?? alert.reason}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No finalization requests yet.</p>
          )}
        </CardContent>
      </Card>
      <Card className="border-border bg-card shadow-card">
        <CardHeader>
          <CardTitle className="text-lg">Messages</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {messages.map((message) => (
            <div key={message.id} className="rounded-xl border border-border p-3 text-sm">
              <p className="font-medium">Listing {message.listing_id}</p>
              <p className="text-muted-foreground">{message.body}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
