import { useEffect, useState } from "react";
import {
  Bell,
  CalendarDays,
  Heart,
  Loader2,
  PackageCheck,
  Send,
  Star,
  TrendingUp,
  MessageSquare,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Props = { userId: string };
type Listing = Database["public"]["Tables"]["marketplace_listings"]["Row"];
type Favorite = {
  listing_id: string;
  marketplace_listings: Pick<
    Listing,
    "title" | "city" | "price_eur" | "availability_status"
  > | null;
};
type SavedSearch = Database["public"]["Tables"]["marketplace_saved_searches"]["Row"];
type Offer = Database["public"]["Tables"]["marketplace_offers"]["Row"];
type Deadline = Database["public"]["Tables"]["student_deadlines"]["Row"];
type GuidanceCase = Database["public"]["Tables"]["guidance_cases"]["Row"];
type Notification = Database["public"]["Tables"]["marketplace_notifications"]["Row"];

const deadlineCategories = ["university", "visa", "housing", "caf", "scholarship", "general"];

export function StudentDashboard({ userId }: Props) {
  const [loading, setLoading] = useState(true);
  const [listings, setListings] = useState<Listing[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [searches, setSearches] = useState<SavedSearch[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [cases, setCases] = useState<GuidanceCase[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [digestEnabled, setDigestEnabled] = useState(false);
  const [deadlineTitle, setDeadlineTitle] = useState("");
  const [deadlineDate, setDeadlineDate] = useState("");
  const [deadlineCategory, setDeadlineCategory] = useState("general");
  const [caseSubject, setCaseSubject] = useState("");
  const [caseDetails, setCaseDetails] = useState("");

  async function load() {
    setLoading(true);
    const [a, b, c, d, e, f, g] = await Promise.all([
      supabase
        .from("marketplace_listings")
        .select("*")
        .eq("seller_id", userId)
        .order("created_at", { ascending: false }),
      supabase
        .from("marketplace_favorites")
        .select("listing_id, marketplace_listings(title, city, price_eur, availability_status)")
        .eq("user_id", userId),
      supabase
        .from("marketplace_saved_searches")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
      supabase
        .from("marketplace_offers")
        .select("*")
        .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
        .order("created_at", { ascending: false }),
      supabase.from("student_deadlines").select("*").eq("user_id", userId).order("due_date"),
      supabase
        .from("guidance_cases")
        .select("*")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false }),
      supabase
        .from("marketplace_notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(10),
    ]);
    setListings(a.data ?? []);
    setFavorites(b.data ?? []);
    setSearches(c.data ?? []);
    setOffers(d.data ?? []);
    setDeadlines(e.data ?? []);
    setCases(f.data ?? []);
    setNotifications(g.data ?? []);
    setDigestEnabled((c.data ?? []).some((item) => item.alerts_enabled));
    setLoading(false);
  }

  useEffect(() => {
    // load is intentionally triggered once for this signed-in user.
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  async function addDeadline() {
    if (!deadlineTitle.trim() || !deadlineDate) {
      toast.error("Add a deadline title and date.");
      return;
    }
    const { error } = await supabase.from("student_deadlines").insert({
      user_id: userId,
      title: deadlineTitle.trim(),
      due_date: deadlineDate,
      category: deadlineCategory,
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    setDeadlineTitle("");
    setDeadlineDate("");
    await load();
    toast.success("Deadline added");
  }

  async function toggleDeadline(item: Deadline) {
    const { error } = await supabase
      .from("student_deadlines")
      .update({ completed: !item.completed })
      .eq("id", item.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    await load();
  }

  async function toggleDigest(search: SavedSearch) {
    const { error } = await supabase
      .from("marketplace_saved_searches")
      .update({ alerts_enabled: !search.alerts_enabled })
      .eq("id", search.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    await load();
    toast.success(search.alerts_enabled ? "Digest alerts paused" : "Digest alerts enabled");
  }

  async function submitCase() {
    if (caseSubject.trim().length < 3 || caseDetails.trim().length < 10) {
      toast.error("Add a clear subject and at least a short explanation.");
      return;
    }
    const { error } = await supabase
      .from("guidance_cases")
      .insert({ user_id: userId, subject: caseSubject.trim(), details: caseDetails.trim() });
    if (error) {
      toast.error(error.message);
      return;
    }
    setCaseSubject("");
    setCaseDetails("");
    await load();
    toast.success("Guidance request submitted");
  }

  async function updateOffer(offer: Offer, status: "accepted" | "rejected") {
    const { error } = await supabase
      .from("marketplace_offers")
      .update({ status })
      .eq("id", offer.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    await load();
    toast.success(
      status === "accepted" ? "Offer accepted. Ask admin to finalize the deal." : "Offer declined",
    );
  }

  async function updateAvailability(listing: Listing, status: "sold" | "rented") {
    const { error } = await supabase
      .from("marketplace_listings")
      .update({ availability_status: status, is_active: false })
      .eq("id", listing.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    await load();
    toast.success(`Listing marked ${status}`);
  }

  const pendingDeadlines = deadlines.filter((item) => !item.completed);
  const unread = notifications.filter((item) => !item.read_at).length;
  const sellerViews = listings.reduce((sum, item) => sum + (item.view_count ?? 0), 0);
  const sellerOffers = offers.filter((offer) => offer.seller_id === userId);
  const receivedOffers = sellerOffers.filter((offer) => offer.status === "pending");
  const soldOrRented = listings.filter((item) => item.availability_status !== "available");
  const avgOffer =
    receivedOffers.length > 0
      ? Math.round(
          receivedOffers.reduce((sum, offer) => sum + Number(offer.amount_eur ?? 0), 0) /
            receivedOffers.length,
        )
      : 0;
  const replyRate = sellerOffers.length
    ? Math.round(
        (sellerOffers.filter((offer) => offer.status !== "pending").length / sellerOffers.length) *
          100,
      )
    : 0;

  return (
    <section className="mt-8 space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Saved listings", value: favorites.length, icon: Heart },
          {
            label: "Active listings",
            value: listings.filter((item) => item.availability_status === "available").length,
            icon: PackageCheck,
          },
          { label: "Upcoming deadlines", value: pendingDeadlines.length, icon: CalendarDays },
          { label: "Unread updates", value: unread, icon: Bell },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label} className="border-border bg-card shadow-card">
            <CardContent className="flex items-center gap-3 pt-6">
              <Icon className="size-5 text-brand" />
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="text-2xl font-semibold">{value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: "Listing views", value: sellerViews, icon: TrendingUp },
          { label: "Offers received", value: sellerOffers.length, icon: MessageSquare },
          { label: "Avg offer", value: avgOffer ? `${avgOffer} EUR` : "n/a", icon: Star },
          { label: "Response rate", value: `${replyRate}%`, icon: Bell },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label} className="border-border bg-card shadow-card">
            <CardContent className="flex items-center gap-3 pt-6">
              <Icon className="size-5 text-brand" />
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="text-2xl font-semibold">{value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">
          <Loader2 className="mr-2 inline size-4 animate-spin" />
          Loading your dashboard…
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border bg-card shadow-card">
          <CardHeader>
            <CardTitle>Deadline tracker</CardTitle>
            <CardDescription>
              Keep visa, housing, CAF, scholarship and university dates together.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-3">
              <Input
                value={deadlineTitle}
                onChange={(e) => setDeadlineTitle(e.target.value)}
                placeholder="e.g. CAF application"
              />
              <Input
                type="date"
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
              />
              <select
                value={deadlineCategory}
                onChange={(e) => setDeadlineCategory(e.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                {deadlineCategories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </div>
            <Button onClick={() => void addDeadline()}>
              <CalendarDays className="size-4" /> Add deadline
            </Button>
            <div className="divide-y divide-border">
              {deadlines.length ? (
                deadlines.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <p
                        className={
                          item.completed
                            ? "text-sm line-through text-muted-foreground"
                            : "text-sm font-medium"
                        }
                      >
                        {item.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.category} ·{" "}
                        {new Date(`${item.due_date}T12:00:00`).toLocaleDateString("en-GB")}
                      </p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => void toggleDeadline(item)}>
                      {item.completed ? "Reopen" : "Complete"}
                    </Button>
                  </div>
                ))
              ) : (
                <p className="py-3 text-sm text-muted-foreground">No deadlines saved yet.</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-card">
          <CardHeader>
            <CardTitle>Guidance case</CardTitle>
            <CardDescription>
              Send a structured request for human review and follow its status here.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              value={caseSubject}
              onChange={(e) => setCaseSubject(e.target.value)}
              placeholder="What do you need help with?"
            />
            <Textarea
              rows={4}
              value={caseDetails}
              onChange={(e) => setCaseDetails(e.target.value)}
              placeholder="Include the key facts, deadline and what you have tried."
            />
            <Button onClick={() => void submitCase()}>
              <Send className="size-4" /> Submit for review
            </Button>
            <div className="divide-y divide-border">
              {cases.map((item) => (
                <div key={item.id} className="py-3">
                  <div className="flex justify-between gap-3">
                    <p className="text-sm font-medium">{item.subject}</p>
                    <Badge variant="secondary">{item.status}</Badge>
                  </div>
                  {item.admin_response ? (
                    <p className="mt-1 text-sm text-muted-foreground">{item.admin_response}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border bg-card shadow-card">
        <CardHeader>
          <CardTitle>Seller dashboard</CardTitle>
          <CardDescription>
            Track your marketplace performance, saved searches and what still needs attention.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <p className="text-sm font-medium">My listings</p>
            <div className="space-y-2">
              {listings.length ? (
                listings.map((item) => (
                  <div key={item.id} className="rounded-xl border border-border p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium">{item.title}</p>
                      <Badge variant="secondary">{item.availability_status}</Badge>
                    </div>
                    <p className="text-muted-foreground">
                      {item.city} · {item.region} · {item.view_count ?? 0} views
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No listings yet.</p>
              )}
            </div>
          </div>
          <div className="space-y-3">
            <p className="text-sm font-medium">Saved search alerts</p>
            <div className="space-y-2">
              {searches.length ? (
                searches.map((search) => (
                  <div key={search.id} className="rounded-xl border border-border p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium">{search.name}</p>
                      <Button size="sm" variant="outline" onClick={() => void toggleDigest(search)}>
                        {search.alerts_enabled ? "Pause digest" : "Enable digest"}
                      </Button>
                    </div>
                    <p className="text-muted-foreground">
                      {search.query || "All listings"} ·{" "}
                      {search.city ? `City: ${search.city}` : "Any city"} ·{" "}
                      {search.alerts_enabled ? "alerts on" : "alerts off"}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  Save a search in the marketplace to get alert-ready.
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border bg-card shadow-card">
        <CardHeader>
          <CardTitle>Digest summary</CardTitle>
          <CardDescription>
            A quick snapshot you can use for a weekly email digest or follow-up reminder.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-border p-4">
            <p className="text-xs text-muted-foreground">Listings sold/rented</p>
            <p className="text-2xl font-semibold">{soldOrRented.length}</p>
          </div>
          <div className="rounded-xl border border-border p-4">
            <p className="text-xs text-muted-foreground">Unread notifications</p>
            <p className="text-2xl font-semibold">{unread}</p>
          </div>
          <div className="rounded-xl border border-border p-4">
            <p className="text-xs text-muted-foreground">Digest alerts</p>
            <p className="text-2xl font-semibold">{digestEnabled ? "On" : "Off"}</p>
          </div>
          <div className="rounded-xl border border-border p-4">
            <p className="text-xs text-muted-foreground">Offers pending</p>
            <p className="text-2xl font-semibold">{receivedOffers.length}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border bg-card shadow-card">
          <CardHeader>
            <CardTitle>Seller centre</CardTitle>
            <CardDescription>
              Manage active listings and buyer offers. Accepted deals still require admin
              finalisation.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="divide-y divide-border">
              {listings.length ? (
                listings.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{item.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.city} · {item.price_eur} EUR · {item.view_count ?? 0} views
                      </p>
                    </div>
                    {item.availability_status === "available" ? (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => void updateAvailability(item, "sold")}
                        >
                          Sold
                        </Button>
                        {item.is_housing ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => void updateAvailability(item, "rented")}
                          >
                            Rented
                          </Button>
                        ) : null}
                      </div>
                    ) : (
                      <Badge variant="secondary">{item.availability_status}</Badge>
                    )}
                  </div>
                ))
              ) : (
                <p className="py-3 text-sm text-muted-foreground">
                  You have not posted a listing yet.
                </p>
              )}
            </div>
            <div className="border-t border-border pt-3">
              {offers
                .filter((item) => item.seller_id === userId && item.status === "pending")
                .map((offer) => (
                  <div
                    key={offer.id}
                    className="mb-2 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-secondary/50 p-3 text-sm"
                  >
                    <span>Offer: {offer.amount_eur} EUR</span>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => void updateOffer(offer, "accepted")}>
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void updateOffer(offer, "rejected")}
                      >
                        Decline
                      </Button>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-card">
          <CardHeader>
            <CardTitle>Saved marketplace activity</CardTitle>
            <CardDescription>Saved searches and recent marketplace notifications.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="mb-2 text-sm font-medium">Saved searches</p>
              {searches.length ? (
                searches.map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-2 text-sm">
                    <span>{item.name}</span>
                    <Badge variant="secondary">
                      {item.alerts_enabled ? "Alerts on" : "Alerts off"}
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  Save a search from Marketplace to see it here.
                </p>
              )}
            </div>
            <div className="border-t border-border pt-4">
              <p className="mb-2 text-sm font-medium">Notifications</p>
              {notifications.length ? (
                notifications.map((item) => (
                  <div key={item.id} className="py-2 text-sm">
                    <p className="font-medium">{item.title}</p>
                    <p className="text-muted-foreground">{item.body}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No marketplace updates yet.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
