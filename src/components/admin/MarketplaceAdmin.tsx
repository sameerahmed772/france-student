import { useEffect, useState } from "react";
import {
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  Trash2,
  AlertTriangle,
  Zap,
  TrendingUp,
  FileText,
  MessageSquare,
  Search,
  ChevronRight,
  UserCheck,
  Ban,
  Filter,
  ArrowUpRight,
  MoreVertical,
  Layers,
  Info
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Listing = Database["public"]["Tables"]["marketplace_listings"]["Row"];
type Report = Database["public"]["Tables"]["marketplace_reports"]["Row"];
type Profile = Database["public"]["Tables"]["marketplace_profiles"]["Row"];
type Message = Database["public"]["Tables"]["marketplace_messages"]["Row"];
type Deal = Database["public"]["Tables"]["marketplace_deals"]["Row"];
type BoostRequest = Database["public"]["Tables"]["marketplace_boost_requests"]["Row"];

interface AdminNote {
  id: string;
  entity_type: string;
  entity_id: string;
  note: string;
  created_at: string;
}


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
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const adminAlerts = reports.filter(
    (report) =>
      report.reason.toLowerCase().includes("admin call") ||
      report.reason.toLowerCase().includes("finalize the deal"),
  );

  async function load() {
    setLoading(true);
    const [a, b, c, d, e, f, notesRes] = await Promise.all([
      supabase.from("marketplace_listings").select("*").order("created_at", { ascending: false }),
      supabase.from("marketplace_reports").select("*").order("created_at", { ascending: false }),
      supabase.from("marketplace_profiles").select("*").order("updated_at", { ascending: false }),
      supabase.from("marketplace_messages").select("*").order("created_at", { ascending: false }),
      supabase.from("marketplace_deals").select("*").order("closed_at", { ascending: false }),
      supabase
        .from("marketplace_boost_requests")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase.from("internal_admin_notes" as any).select("*").order("created_at", { ascending: false }),
    ]);

    setListings((a.data as Listing[]) ?? []);
    setReports((b.data as Report[]) ?? []);
    setProfiles((c.data as Profile[]) ?? []);
    setMessages((d.data as Message[]) ?? []);
    setDeals((e.data as Deal[]) ?? []);
    setBoostRequests((f.data as BoostRequest[]) ?? []);

    if (notesRes.data) {
      const noteMap: Record<string, string> = {};
      (notesRes.data as any[]).forEach((n: AdminNote) => {
        noteMap[`${n.entity_type}:${n.entity_id}`] = n.note;
      });
      setAdminNotes(noteMap);
    }

    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function saveNote(entityType: string, entityId: string) {
    if (!noteDraft.trim()) return;
    const { error } = await (supabase.rpc as any)("upsert_admin_note", {
      p_entity_type: entityType,
      p_entity_id: entityId,
      p_note: noteDraft.trim(),
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Admin note saved");
    setAdminNotes((prev) => ({ ...prev, [`${entityType}:${entityId}`]: noteDraft.trim() }));
    setEditingNote(null);
    setNoteDraft("");
  }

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
    if (!window.confirm("Are you sure you want to delete this listing?")) return;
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

  const filteredListings = listings.filter(
    (l) =>
      !searchQuery ||
      l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.city.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="space-y-8 pb-12">
      {/* Executive Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-4xl">
            Command <span className="text-brand">Center</span>
          </h1>
          <p className="mt-1 text-muted-foreground">
            Marketplace Intelligence & Moderation Engine
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => void load()} 
            disabled={loading} 
            className="h-10 rounded-xl border-border/50 bg-card/50 backdrop-blur-sm gap-2"
          >
            <RefreshCw className={loading ? "size-4 animate-spin" : "size-4"} />
            Sync Data
          </Button>
          <Button className="h-10 rounded-xl bg-brand text-brand-foreground shadow-lift gap-2">
            <ArrowUpRight className="size-4" />
            Export Audit
          </Button>
        </div>
      </div>
      {/* KPI Command Bar */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="group relative overflow-hidden border-none bg-secondary/10 shadow-none transition-all hover:bg-secondary/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="rounded-lg bg-brand/10 p-2 text-brand">
                <FileText className="size-5" />
              </div>
              <Badge variant="outline" className="border-brand/20 bg-brand/5 text-brand">
                Live
              </Badge>
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Listings</p>
            <p className="mt-1 text-3xl font-black tabular-nums">{listings.length}</p>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="font-bold text-amber-500">{listings.filter((l) => !l.approved).length}</span>
              <span>Pending Review</span>
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden border-none bg-secondary/10 shadow-none transition-all hover:bg-secondary/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="rounded-lg bg-destructive/10 p-2 text-destructive">
                <AlertTriangle className="size-5" />
              </div>
              {reports.filter((r) => r.status === "open").length > 0 && (
                <Badge variant="destructive" className="animate-pulse">
                  Urgent
                </Badge>
              )}
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Active Reports</p>
            <p className="mt-1 text-3xl font-black tabular-nums">{reports.filter((r) => r.status === "open").length}</p>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="font-bold">{reports.length}</span>
              <span>Lifetime reports</span>
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden border-none bg-secondary/10 shadow-none transition-all hover:bg-secondary/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="rounded-lg bg-info/10 p-2 text-info">
                <UserCheck className="size-5" />
              </div>
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Pending Sellers</p>
            <p className="mt-1 text-3xl font-black tabular-nums">
              {profiles.filter((p) => !p.verified && !p.banned).length}
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="font-bold text-destructive">{profiles.filter((p) => p.banned).length}</span>
              <span>Banned accounts</span>
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden border-none bg-emerald-500/5 shadow-none transition-all hover:bg-emerald-500/10">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-500">
                <TrendingUp className="size-5" />
              </div>
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Closed Deals</p>
            <p className="mt-1 text-3xl font-black tabular-nums text-emerald-600 dark:text-emerald-400">{closedDeals.length}</p>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span>Vol:</span>
              <span className="font-bold text-foreground">{closedSales.toLocaleString()} €</span>
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden border-none bg-brand/5 shadow-none transition-all hover:bg-brand/10">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="rounded-lg bg-brand/10 p-2 text-brand">
                <Zap className="size-5" />
              </div>
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Total Revenue</p>
            <p className="mt-1 text-3xl font-black tabular-nums text-brand">{earnings.toLocaleString()} €</p>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span>Platform Service Fees</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* KPI Command Bar */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="group relative overflow-hidden border-none bg-secondary/10 shadow-none transition-all hover:bg-secondary/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="rounded-lg bg-brand/10 p-2 text-brand">
                <FileText className="size-5" />
              </div>
              <Badge variant="outline" className="border-brand/20 bg-brand/5 text-brand">
                Live
              </Badge>
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Listings</p>
            <p className="mt-1 text-3xl font-black tabular-nums">{listings.length}</p>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="font-bold text-amber-500">{listings.filter((l) => !l.approved).length}</span>
              <span>Pending Review</span>
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden border-none bg-secondary/10 shadow-none transition-all hover:bg-secondary/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="rounded-lg bg-destructive/10 p-2 text-destructive">
                <AlertTriangle className="size-5" />
              </div>
              {reports.filter((r) => r.status === "open").length > 0 && (
                <Badge variant="destructive" className="animate-pulse">
                  Urgent
                </Badge>
              )}
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Active Reports</p>
            <p className="mt-1 text-3xl font-black tabular-nums">{reports.filter((r) => r.status === "open").length}</p>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="font-bold">{reports.length}</span>
              <span>Lifetime reports</span>
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden border-none bg-secondary/10 shadow-none transition-all hover:bg-secondary/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="rounded-lg bg-info/10 p-2 text-info">
                <UserCheck className="size-5" />
              </div>
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Pending Sellers</p>
            <p className="mt-1 text-3xl font-black tabular-nums">
              {profiles.filter((p) => !p.verified && !p.banned).length}
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="font-bold text-destructive">{profiles.filter((p) => p.banned).length}</span>
              <span>Banned accounts</span>
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden border-none bg-emerald-500/5 shadow-none transition-all hover:bg-emerald-500/10">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-500">
                <TrendingUp className="size-5" />
              </div>
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Closed Deals</p>
            <p className="mt-1 text-3xl font-black tabular-nums text-emerald-600 dark:text-emerald-400">{closedDeals.length}</p>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span>Vol:</span>
              <span className="font-bold text-foreground">{closedSales.toLocaleString()} €</span>
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden border-none bg-brand/5 shadow-none transition-all hover:bg-brand/10">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="rounded-lg bg-brand/10 p-2 text-brand">
                <Zap className="size-5" />
              </div>
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Total Revenue</p>
            <p className="mt-1 text-3xl font-black tabular-nums text-brand">{earnings.toLocaleString()} €</p>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span>Platform Service Fees</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="listings" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-6 h-auto p-1 bg-secondary/50">
          <TabsTrigger value="listings" className="gap-1.5 py-2">
            <FileText className="size-3.5" /> Listings ({listings.length})
          </TabsTrigger>
          <TabsTrigger value="sellers" className="gap-1.5 py-2">
            <ShieldCheck className="size-3.5" /> Sellers ({profiles.length})
          </TabsTrigger>
          <TabsTrigger value="boosts" className="gap-1.5 py-2">
            <Zap className="size-3.5" /> Boosts ({boostRequests.length})
          </TabsTrigger>
          <TabsTrigger value="reports" className="gap-1.5 py-2">
            <AlertTriangle className="size-3.5" /> Reports ({reports.length})
          </TabsTrigger>
          <TabsTrigger value="deals" className="gap-1.5 py-2">
            <TrendingUp className="size-3.5" /> Deals ({deals.length})
          </TabsTrigger>
          <TabsTrigger value="messages" className="gap-1.5 py-2">
            <MessageSquare className="size-3.5" /> Messages ({messages.length})
          </TabsTrigger>
        </TabsList>

        {/* Listings Tab */}
        <TabsContent value="listings" className="space-y-4 mt-4">
          <div className="flex items-center gap-2">
            <Search className="size-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search listings by title or city…"
              className="max-w-sm h-9"
            />
          </div>

          <div className="space-y-3">
            {filteredListings.map((listing) => {
              const noteKey = `listing:${listing.id}`;
              const currentNote = adminNotes[noteKey];
              const isEditing = editingNote === noteKey;

              return (
                <div key={listing.id} className="rounded-xl border border-border bg-card p-4 space-y-3 shadow-card">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold">{listing.title}</p>
                        {listing.approved ? (
                          <Badge className="bg-emerald-500/15 text-emerald-600 text-[10px]">Approved</Badge>
                        ) : (
                          <Badge variant="outline" className="text-amber-600 border-amber-500/40 text-[10px]">
                            Pending
                          </Badge>
                        )}
                        {listing.boost_level && listing.boost_level !== "none" ? (
                          <Badge className="bg-brand/15 text-brand text-[10px]">{listing.boost_level}</Badge>
                        ) : null}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {listing.category} · {listing.city} ({listing.region ?? "No region"}) · {listing.price_eur} EUR · Views: {listing.view_count ?? 0}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {!listing.approved && (
                        <Button size="sm" variant="default" onClick={() => approve(listing.id)} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                          Approve
                        </Button>
                      )}
                      <Button size="sm" variant="outline" onClick={() => void closeDeal(listing)}>
                        <CheckCircle2 className="size-3.5 mr-1" /> Close deal
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => removeListing(listing.id)} className="text-destructive hover:bg-destructive/10">
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Internal Admin Note */}
                  <div className="rounded-lg bg-secondary/30 p-2.5 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-muted-foreground">Internal Note (Admin only)</span>
                      {!isEditing ? (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNote(noteKey);
                            setNoteDraft(currentNote ?? "");
                          }}
                          className="text-brand hover:underline"
                        >
                          {currentNote ? "Edit" : "+ Add note"}
                        </button>
                      ) : null}
                    </div>
                    {isEditing ? (
                      <div className="flex gap-2 pt-1">
                        <Input
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="Private admin note..."
                          className="h-8 text-xs bg-background"
                        />
                        <Button size="sm" className="h-8 px-2.5 text-xs" onClick={() => void saveNote("listing", listing.id)}>
                          Save
                        </Button>
                        <Button size="sm" variant="outline" className="h-8 px-2 text-xs" onClick={() => setEditingNote(null)}>
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <p className="text-muted-foreground italic">
                        {currentNote || "No internal notes recorded."}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </TabsContent>

        {/* Sellers Tab */}
        <TabsContent value="sellers" className="space-y-3 mt-4">
          {profiles.map((profile) => {
            const noteKey = `marketplace_profile:${profile.user_id}`;
            const currentNote = adminNotes[noteKey];
            const isEditing = editingNote === noteKey;

            return (
              <div
                key={profile.user_id}
                className="rounded-xl border border-border bg-card p-4 space-y-3 shadow-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{profile.display_name ?? "Anonymous Seller"}</p>
                      {profile.verified ? (
                        <Badge className="bg-emerald-500/15 text-emerald-600 text-[10px]">Verified</Badge>
                      ) : (
                        <Badge variant="outline" className="text-amber-600 text-[10px]">Unverified</Badge>
                      )}
                      {profile.banned ? (
                        <Badge variant="destructive" className="text-[10px]">Banned</Badge>
                      ) : null}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      User ID: {profile.user_id} {profile.phone ? `· ${profile.phone}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => verify(profile.user_id)}
                      disabled={profile.verified || profile.banned}
                    >
                      <ShieldCheck className="size-3.5 mr-1" /> {profile.verified ? "Verified" : "Verify Seller"}
                    </Button>
                    <Button
                      size="sm"
                      variant={profile.banned ? "default" : "destructive"}
                      onClick={() => void setBanned(profile, !profile.banned)}
                    >
                      {profile.banned ? "Unban" : "Ban User"}
                    </Button>
                  </div>
                </div>

                {/* Internal Admin Note */}
                <div className="rounded-lg bg-secondary/30 p-2.5 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-muted-foreground">Internal Note</span>
                    {!isEditing ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNote(noteKey);
                          setNoteDraft(currentNote ?? "");
                        }}
                        className="text-brand hover:underline"
                      >
                        {currentNote ? "Edit" : "+ Add note"}
                      </button>
                    ) : null}
                  </div>
                  {isEditing ? (
                    <div className="flex gap-2 pt-1">
                      <Input
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="Private note about seller..."
                        className="h-8 text-xs bg-background"
                      />
                      <Button size="sm" className="h-8 px-2.5 text-xs" onClick={() => void saveNote("marketplace_profile", profile.user_id)}>
                        Save
                      </Button>
                      <Button size="sm" variant="outline" className="h-8 px-2 text-xs" onClick={() => setEditingNote(null)}>
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <p className="text-muted-foreground italic">{currentNote || "No internal notes."}</p>
                  )}
                </div>
              </div>
            );
          })}
        </TabsContent>

        {/* Boost Requests Tab */}
        <TabsContent value="boosts" className="space-y-3 mt-4">
          {boostRequests.length ? (
            boostRequests.map((request) => (
              <div key={request.id} className="rounded-xl border border-border bg-card p-4 space-y-2 shadow-card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">Listing: {request.listing_id}</p>
                      <Badge variant="outline">{request.status}</Badge>
                      <Badge className="bg-brand/15 text-brand">{request.package_key}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Budget: {request.budget_eur} EUR · Requested: {new Date(request.created_at).toLocaleDateString()}
                    </p>
                    {request.request_note ? (
                      <p className="text-xs text-muted-foreground mt-0.5">Note: {request.request_note}</p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => void applyBoost(request, "standard")} disabled={request.status === "active"}>
                      Standard (3d)
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => void applyBoost(request, "featured")} disabled={request.status === "active"}>
                      Featured (7d)
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => void applyBoost(request, "premium")} disabled={request.status === "active"}>
                      Premium (14d)
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => void rejectBoost(request)} disabled={request.status === "rejected"}>
                      Reject
                    </Button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground py-6 text-center">No boost requests submitted yet.</p>
          )}
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-3 mt-4">
          {reports.length ? (
            reports.map((report) => {
              const noteKey = `marketplace_report:${report.id}`;
              const currentNote = adminNotes[noteKey];
              const isEditing = editingNote === noteKey;

              return (
                <div key={report.id} className="rounded-xl border border-border bg-card p-4 space-y-2 shadow-card">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold">{report.reason}</p>
                      <p className="text-xs text-muted-foreground mt-1">{report.details ?? "No details provided"}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        Listing: {report.listing_id} · Reported by: {report.reporter_id}
                      </p>
                    </div>
                    <Badge variant={report.status === "open" ? "destructive" : "secondary"}>
                      {report.status}
                    </Badge>
                  </div>

                  {/* Internal Admin Note */}
                  <div className="rounded-lg bg-secondary/30 p-2.5 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-muted-foreground">Internal Investigation Note</span>
                      {!isEditing ? (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNote(noteKey);
                            setNoteDraft(currentNote ?? "");
                          }}
                          className="text-brand hover:underline"
                        >
                          {currentNote ? "Edit" : "+ Add note"}
                        </button>
                      ) : null}
                    </div>
                    {isEditing ? (
                      <div className="flex gap-2 pt-1">
                        <Input
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="Investigation findings..."
                          className="h-8 text-xs bg-background"
                        />
                        <Button size="sm" className="h-8 px-2.5 text-xs" onClick={() => void saveNote("marketplace_report", report.id)}>
                          Save
                        </Button>
                        <Button size="sm" variant="outline" className="h-8 px-2 text-xs" onClick={() => setEditingNote(null)}>
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <p className="text-muted-foreground italic">{currentNote || "No notes."}</p>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-sm text-muted-foreground py-6 text-center">No reports filed.</p>
          )}
        </TabsContent>

        {/* Deals Tab */}
        <TabsContent value="deals" className="space-y-3 mt-4">
          {closedDeals.length ? (
            closedDeals.map((deal) => (
              <div
                key={deal.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 text-sm shadow-card"
              >
                <div>
                  <p className="font-semibold">
                    {deal.deal_type === "housing" ? "Housing Rental" : "Item Sale"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Closed: {new Date(deal.closed_at).toLocaleDateString()} · Listing ID: {deal.listing_id}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{deal.final_price_eur} EUR deal volume</p>
                  <p className="font-bold text-emerald-600 dark:text-emerald-400">
                    +{deal.service_fee_eur} EUR earnings
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground py-6 text-center">No closed deals recorded yet.</p>
          )}
        </TabsContent>

        {/* Messages Tab */}
        <TabsContent value="messages" className="space-y-3 mt-4">
          {messages.length ? (
            messages.slice(0, 30).map((msg) => (
              <div key={msg.id} className="rounded-xl border border-border bg-card p-3 text-sm shadow-card">
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                  <span>From: {msg.sender_id.slice(0, 8)}... → To: {msg.recipient_id.slice(0, 8)}...</span>
                  <span>{new Date(msg.created_at).toLocaleTimeString()}</span>
                </div>
                <p className="text-foreground">{msg.body}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground py-6 text-center">No messages logged.</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
