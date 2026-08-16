import { createFileRoute, Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { getAdminUser } from "@/lib/admin-users.functions";
import { routeSeo } from "@/lib/seo";

type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  nationality: string | null;
  study_level: string | null;
  target_city: string | null;
  target_intake: string | null;
  created_at: string;
  updated_at: string;
};

type MarketplaceProfile = {
  user_id: string;
  display_name: string;
  phone: string | null;
  bio: string | null;
  verified: boolean;
  banned: boolean;
  verification_status: string;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
};

type Listing = {
  id: string;
  title: string;
  listing_type: string;
  category: string;
  city: string;
  region: string | null;
  price_eur: number;
  approved: boolean;
  is_active: boolean;
  availability_status: string;
  created_at: string;
};

type Offer = {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  amount_eur: number;
  status: string;
  created_at: string;
};

type Message = {
  id: string;
  listing_id: string;
  sender_id: string;
  recipient_id: string;
  body: string;
  created_at: string;
};

type Deadline = {
  id: string;
  title: string;
  category: string;
  due_date: string;
  completed: boolean;
  notes: string | null;
};

type GuidanceCase = {
  id: string;
  subject: string;
  category: string;
  status: string;
  details: string;
  created_at: string;
  updated_at: string;
};

type SavedSearch = {
  id: string;
  name: string;
  query: string;
  listing_type: string;
  city: string | null;
  alerts_enabled: boolean;
  created_at: string;
};

type Favorite = {
  listing_id: string;
};

type AuthActivity = {
  id: string;
  event: string;
  detail: string | null;
  email: string | null;
  created_at: string;
};

export const Route = createFileRoute("/_authenticated/admin/users/$userId")({
  head: () => ({
    ...routeSeo("/help", { noIndex: true }),
    meta: [
      { title: "Admin user profile | France Student Hub" },
      {
        name: "description",
        content: "Inspect a single user across profile, marketplace, support and admin activity.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: async ({ params }) => {
    const userId = params.userId;
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) throw new Error("Unauthorized");
    const identity = await getAdminUser({
      data: { userId, accessToken: sessionData.session.access_token },
    });
    if (!identity.found) {
      return {
        identity,
        userId,
        profile: null,
        marketplace: null,
        listings: [] as Listing[],
        offers: [] as Offer[],
        messages: [] as Message[],
        deadlines: [] as Deadline[],
        cases: [] as GuidanceCase[],
        searches: [] as SavedSearch[],
        favorites: [] as Favorite[],
        activity: [] as AuthActivity[],
        requests: [],
      };
    }
    const [profileResult, marketplaceResult] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase.from("marketplace_profiles").select("*").eq("user_id", userId).maybeSingle(),
    ]);
    const email = profileResult.data?.email ?? "";
    const [listings, offers, messages, deadlines, cases, searches, favorites, activity, requests] =
      await Promise.all([
        supabase.from("marketplace_listings").select("*").eq("seller_id", userId),
        supabase
          .from("marketplace_offers")
          .select("*")
          .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`),
        supabase
          .from("marketplace_messages")
          .select("*")
          .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`),
        supabase.from("student_deadlines").select("*").eq("user_id", userId).order("due_date"),
        supabase
          .from("guidance_cases")
          .select("*")
          .eq("user_id", userId)
          .order("updated_at", { ascending: false }),
        supabase
          .from("marketplace_saved_searches")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false }),
        supabase.from("marketplace_favorites").select("listing_id").eq("user_id", userId),
        supabase
          .from("auth_activity")
          .select("*")
          .or(`user_id.eq.${userId},email.eq.${email}`)
          .order("created_at", { ascending: false })
          .limit(100),
        email
          ? supabase
              .from("contact_requests")
              .select("*")
              .eq("email", email)
              .order("created_at", { ascending: false })
          : Promise.resolve({ data: [] }),
      ]);

    return {
      identity,
      userId,
      profile: profileResult.data as Profile | null,
      marketplace: marketplaceResult.data as MarketplaceProfile | null,
      listings: (listings.data as Listing[]) ?? [],
      offers: (offers.data as Offer[]) ?? [],
      messages: (messages.data as Message[]) ?? [],
      deadlines: (deadlines.data as Deadline[]) ?? [],
      cases: (cases.data as GuidanceCase[]) ?? [],
      searches: (searches.data as SavedSearch[]) ?? [],
      favorites: (favorites.data as Favorite[]) ?? [],
      activity: (activity.data as AuthActivity[]) ?? [],
      requests: (requests as { data?: unknown[] }).data ?? [],
    };
  },
  component: AdminUserPage,
});

function fmt(date: string) {
  return new Date(date).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
}

function AdminUserPage() {
  const data = Route.useLoaderData();
  if (!data.identity.found) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold">User not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This Auth user does not exist or has been deleted.
        </p>
        <Link to="/admin" className="mt-6 inline-block underline underline-offset-4">
          Return to Admin
        </Link>
      </div>
    );
  }
  const allOfferStats = {
    total: data.offers.length,
    received: data.offers.filter((offer) => offer.seller_id === data.userId).length,
    sent: data.offers.filter((offer) => offer.buyer_id === data.userId).length,
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            <Link to="/admin" className="underline underline-offset-4">
              Admin
            </Link>{" "}
            / User profile
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            {data.profile?.full_name ??
              data.marketplace?.display_name ??
              data.identity.user.email ??
              "User"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {data.identity.user.email ?? "No email"} · {data.userId}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant={data.marketplace?.verified ? "default" : "secondary"}>
            {data.marketplace?.verified ? "Verified seller" : "Unverified"}
          </Badge>
          {data.marketplace?.banned ? <Badge variant="destructive">Banned</Badge> : null}
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Card className="border-border bg-card shadow-card">
          <CardHeader>
            <CardTitle className="text-base">Account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p>{data.identity.user.email ?? "No email"}</p>
            <p>Created {fmt(data.identity.user.createdAt)}</p>
            <p>Email {data.identity.user.emailConfirmedAt ? "verified" : "not verified"}</p>
            <p>Role {data.identity.user.roles.join(", ") || "member"}</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card shadow-card">
          <CardHeader>
            <CardTitle className="text-base">Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p>
              {data.profile ? (data.profile.nationality ?? "No nationality") : "Profile not found"}
            </p>
            <p>{data.profile?.study_level ?? "No study level"}</p>
            <p>{data.profile?.target_city ?? "No target city"}</p>
            <p>{data.profile?.target_intake ?? "No intake"}</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card shadow-card">
          <CardHeader>
            <CardTitle className="text-base">Marketplace</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p>{data.listings.length} listings</p>
            <p>{allOfferStats.total} offers</p>
            <p>{data.messages.length} messages</p>
            <p>{data.searches.length} saved searches</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card shadow-card">
          <CardHeader>
            <CardTitle className="text-base">Support</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p>{data.requests.length} guidance requests</p>
            <p>{data.deadlines.length} deadlines</p>
            <p>{data.cases.length} guidance cases</p>
            <p>{data.activity.length} auth events</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card className="border-border bg-card shadow-card">
          <CardHeader>
            <CardTitle className="text-lg">Marketplace listings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.listings.length ? (
              data.listings.map((listing) => (
                <div key={listing.id} className="rounded-xl border border-border p-3 text-sm">
                  <p className="font-medium">{listing.title}</p>
                  <p className="text-muted-foreground">
                    {listing.category} · {listing.city} · {listing.price_eur} EUR
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {listing.listing_type} · {listing.availability_status} ·{" "}
                    {listing.approved ? "approved" : "pending"}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No listings.</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-card">
          <CardHeader>
            <CardTitle className="text-lg">Offers and messages</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="mb-2 text-sm font-medium">Offers</p>
              <div className="space-y-2">
                {data.offers.length ? (
                  data.offers.map((offer) => (
                    <div key={offer.id} className="rounded-xl border border-border p-3 text-sm">
                      <p>
                        {offer.amount_eur} EUR · {offer.status}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Listing {offer.listing_id} · {fmt(offer.created_at)}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No offers.</p>
                )}
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Messages</p>
              <div className="space-y-2">
                {data.messages.length ? (
                  data.messages.map((message) => (
                    <div key={message.id} className="rounded-xl border border-border p-3 text-sm">
                      <p className="line-clamp-2">{message.body}</p>
                      <p className="text-xs text-muted-foreground">
                        Listing {message.listing_id} · {fmt(message.created_at)}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No messages.</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card className="border-border bg-card shadow-card">
          <CardHeader>
            <CardTitle className="text-lg">Dashboard data</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="mb-2 text-sm font-medium">Saved searches</p>
              {data.searches.length ? (
                data.searches.map((search) => (
                  <div key={search.id} className="rounded-xl border border-border p-3 text-sm">
                    <p className="font-medium">{search.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {search.query || "All terms"} · {search.listing_type}{" "}
                      {search.city ? `· ${search.city}` : ""}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No saved searches.</p>
              )}
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Deadlines</p>
              {data.deadlines.length ? (
                data.deadlines.map((deadline) => (
                  <div key={deadline.id} className="rounded-xl border border-border p-3 text-sm">
                    <p className="font-medium">{deadline.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {deadline.category} · {deadline.due_date} ·{" "}
                      {deadline.completed ? "completed" : "open"}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No deadlines.</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-card">
          <CardHeader>
            <CardTitle className="text-lg">Account and support history</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="mb-2 text-sm font-medium">Auth activity</p>
              {data.activity.length ? (
                data.activity.map((entry) => (
                  <div key={entry.id} className="rounded-xl border border-border p-3 text-sm">
                    <p className="font-medium">{entry.event}</p>
                    <p className="text-xs text-muted-foreground">
                      {entry.email ?? "Unknown"} · {fmt(entry.created_at)}
                    </p>
                    {entry.detail ? (
                      <p className="text-xs text-muted-foreground">{entry.detail}</p>
                    ) : null}
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No auth activity.</p>
              )}
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Guidance cases</p>
              {data.cases.length ? (
                data.cases.map((item) => (
                  <div key={item.id} className="rounded-xl border border-border p-3 text-sm">
                    <p className="font-medium">{item.subject}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.category} · {item.status}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No guidance cases.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
