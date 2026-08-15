import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, Loader2, RefreshCw, Search, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SettingsEditor } from "@/components/admin/SettingsEditor";
import { AdminAccess } from "@/components/admin/AdminAccess";
import { AccommodationManager } from "@/components/admin/AccommodationManager";
import { MarketplaceAdmin } from "@/components/admin/MarketplaceAdmin";
import { AuthActivityLog } from "@/components/admin/AuthActivityLog";
import { PlatformOperations } from "@/components/admin/PlatformOperations";
import { SupportTicketsAdmin } from "@/components/admin/SupportTicketsAdmin";
import { RoomViewingAdmin } from "@/components/admin/RoomViewingAdmin";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, useIsAdmin } from "@/hooks/useAuth";
import type { Database } from "@/integrations/supabase/types";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin | France Student Hub" },
      {
        name: "description",
        content: "Internal dashboard for guidance requests, feedback and subscribers.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

type Request = {
  id: string;
  full_name: string;
  email: string;
  nationality: string | null;
  topic: string | null;
  plan: string | null;
  message: string;
  status: string;
  created_at: string;
};

type MarketplaceProfile = Database["public"]["Tables"]["marketplace_profiles"]["Row"];
type StudentProfile = Database["public"]["Tables"]["profiles"]["Row"];

const STATUSES = ["new", "in_progress", "answered", "closed"];

function fmt(date: string) {
  return new Date(date).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
}

function toCsv(rows: Record<string, unknown>[]) {
  if (rows.length === 0) return "";
  const keys = Object.keys(rows[0]!);
  const escape = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [keys.join(","), ...rows.map((r) => keys.map((k) => escape(r[k])).join(","))].join("\n");
}

function download(name: string, rows: Record<string, unknown>[]) {
  const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function AdminPage() {
  const { isAdmin, checking } = useIsAdmin();
  const [requests, setRequests] = useState<Request[]>([]);
  const [subscribers, setSubscribers] = useState<
    { id: string; email: string; source: string | null; created_at: string }[]
  >([]);
  const [feedback, setFeedback] = useState<
    {
      id: string;
      content_label: string | null;
      page_path: string | null;
      helpful: boolean;
      comment: string | null;
      created_at: string;
    }[]
  >([]);
  const [questions, setQuestions] = useState<
    { id: string; question: string; answered: boolean; created_at: string }[]
  >([]);
  const [userSearch, setUserSearch] = useState("");
  const [userMatches, setUserMatches] = useState<
    {
      profile: StudentProfile | null;
      marketplace: MarketplaceProfile | null;
    }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { user } = useAuth();

  const load = useCallback(async () => {
    setLoading(true);
    const [r, s, f, q] = await Promise.all([
      supabase.from("contact_requests").select("*").order("created_at", { ascending: false }),
      supabase.from("newsletter_subscribers").select("*").order("created_at", { ascending: false }),
      supabase.from("content_feedback").select("*").order("created_at", { ascending: false }),
      supabase
        .from("ai_questions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200),
    ]);
    setRequests((r.data as Request[]) ?? []);
    setSubscribers(s.data ?? []);
    setFeedback(f.data ?? []);
    setQuestions(q.data ?? []);
    setLoading(false);
  }, []);

  const searchUsers = useCallback(async (term: string) => {
    const q = term.trim();
    if (q.length < 2) {
      setUserMatches([]);
      return;
    }

    const [profilesResult, marketplaceResult] = await Promise.all([
      supabase
        .from("profiles")
        .select(
          "id, email, full_name, nationality, study_level, target_city, target_intake, created_at, updated_at",
        )
        .or(
          `email.ilike.%${q}%,full_name.ilike.%${q}%,nationality.ilike.%${q}%,target_city.ilike.%${q}%`,
        )
        .order("updated_at", { ascending: false })
        .limit(20),
      supabase
        .from("marketplace_profiles")
        .select("*")
        .or(`display_name.ilike.%${q}%,phone.ilike.%${q}%`)
        .order("updated_at", { ascending: false })
        .limit(20),
    ]);

    const studentProfiles = (profilesResult.data ?? []) as StudentProfile[];
    const marketplaceProfiles = (marketplaceResult.data ?? []) as MarketplaceProfile[];
    const paired = new Map<
      string,
      { profile: StudentProfile | null; marketplace: MarketplaceProfile | null }
    >();

    studentProfiles.forEach((profile) => {
      paired.set(profile.id, { profile, marketplace: null });
    });
    marketplaceProfiles.forEach((profile) => {
      const existing = paired.get(profile.user_id);
      if (existing) {
        existing.marketplace = profile;
      } else {
        paired.set(profile.user_id, { profile: null, marketplace: profile });
      }
    });

    setUserMatches([...paired.values()]);
  }, []);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      void searchUsers(userSearch);
    }, 250);
    return () => window.clearTimeout(handle);
  }, [searchUsers, userSearch]);

  useEffect(() => {
    if (!isAdmin) return;
    void load();
  }, [isAdmin, load]);

  const filteredRequests = useMemo(() => {
    const term = query.trim().toLowerCase();
    return requests.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (!term) return true;
      return [r.full_name, r.email, r.topic, r.plan, r.nationality, r.message]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(term));
    });
  }, [requests, query, statusFilter]);

  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("contact_requests").update({ status }).eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    setRequests((rows) => rows.map((r) => (r.id === id ? { ...r, status } : r)));
    toast.success("Status updated");
  }

  if (checking) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <ShieldAlert className="mx-auto size-8 text-muted-foreground" />
        <h1 className="mt-4 text-2xl font-semibold">Admins only</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Role check failed: the account{user?.email ? ` ${user.email}` : ""} is signed in but does
          not hold the admin role, so this dashboard stays locked.
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          Admin rights are granted automatically only to the configured site-owner account. Contact
          support if you need help recovering admin access.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Button asChild variant="outline">
            <Link to="/login-help">Login troubleshooting</Link>
          </Button>
          <Button asChild className="bg-brand-gradient text-brand-foreground">
            <Link to="/auth">Go to sign in</Link>
          </Button>
        </div>
      </div>
    );
  }

  const helpfulPct = feedback.length
    ? Math.round((feedback.filter((f) => f.helpful).length / feedback.length) * 100)
    : 0;

  const stats = [
    { label: "Guidance requests", value: requests.length },
    { label: "New / unhandled", value: requests.filter((r) => r.status === "new").length },
    { label: "Subscribers", value: subscribers.length },
    { label: "Helpful votes", value: `${helpfulPct}%` },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 md:py-14">
      <div className="rounded-3xl border border-brand/20 bg-panel-gradient p-6 shadow-lift md:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
              Operations center
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
              Admin dashboard
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Everything students submit across the site, in one place.
              {user?.email ? <span className="ml-1">Signed in as {user.email}.</span> : null}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </Button>
        </div>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="border-border bg-card shadow-card">
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <p className="mt-1 text-2xl font-semibold">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {loading ? <p className="mt-8 text-sm text-muted-foreground">Loading data…</p> : null}

      <div className="mt-8 overflow-x-auto pb-2">
        <Tabs defaultValue="requests" className="mt-0">
          <TabsList className="flex w-max flex-nowrap">
            <TabsTrigger value="requests">Requests ({requests.length})</TabsTrigger>
            <TabsTrigger value="feedback">Feedback ({feedback.length})</TabsTrigger>
            <TabsTrigger value="questions">AI questions ({questions.length})</TabsTrigger>
            <TabsTrigger value="subscribers">Subscribers ({subscribers.length})</TabsTrigger>
            <TabsTrigger value="activity">Auth activity</TabsTrigger>
            <TabsTrigger value="access">Admin access</TabsTrigger>
            <TabsTrigger value="housing">Accommodation</TabsTrigger>
            <TabsTrigger value="marketplace">Marketplace</TabsTrigger>
            <TabsTrigger value="operations">Operations</TabsTrigger>
            <TabsTrigger value="support">Support inbox</TabsTrigger>
            <TabsTrigger value="viewings">Room viewing</TabsTrigger>
            <TabsTrigger value="settings">Key figures</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
          </TabsList>

          <TabsContent value="requests">
            <Card className="border-border bg-card shadow-card">
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle className="text-lg">Guidance & contact requests</CardTitle>
                  <CardDescription>Update the status as you work through them.</CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => download("requests.csv", requests)}
                >
                  <Download className="size-4" /> CSV
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative min-w-[220px] flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search name, email, topic or message"
                      className="pl-9"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-44">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All statuses</SelectItem>
                      {STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s.replace("_", " ")}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {filteredRequests.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    {requests.length === 0 ? "No requests yet." : "No requests match this filter."}
                  </p>
                ) : null}
                {filteredRequests.map((r) => (
                  <div key={r.id} className="rounded-xl border border-border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-medium">
                          {r.full_name} ·{" "}
                          <a className="underline underline-offset-4" href={`mailto:${r.email}`}>
                            {r.email}
                          </a>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {fmt(r.created_at)} · {r.topic ?? "General"}
                          {r.plan ? ` · ${r.plan}` : ""}
                          {r.nationality ? ` · ${r.nationality}` : ""}
                        </p>
                      </div>
                      <Select value={r.status} onValueChange={(v) => setStatus(r.id, v)}>
                        <SelectTrigger className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUSES.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s.replace("_", " ")}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap text-sm text-foreground/80">
                      {r.message}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="feedback">
            <Card className="border-border bg-card shadow-card">
              <CardHeader>
                <CardTitle className="text-lg">Content feedback</CardTitle>
                <CardDescription>
                  “Was this helpful?” votes and comments, newest first.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {feedback.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No feedback yet.</p>
                ) : (
                  <ul className="divide-y divide-border">
                    {feedback.map((f) => (
                      <li key={f.id} className="py-3">
                        <div className="flex items-center gap-3 text-sm">
                          <Badge variant={f.helpful ? "default" : "destructive"}>
                            {f.helpful ? "Helpful" : "Not helpful"}
                          </Badge>
                          <span className="font-medium">
                            {f.content_label ?? f.page_path ?? "—"}
                          </span>
                          <span className="text-xs text-muted-foreground">{fmt(f.created_at)}</span>
                        </div>
                        {f.comment ? (
                          <p className="mt-1 text-sm text-muted-foreground">{f.comment}</p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="questions">
            <Card className="border-border bg-card shadow-card">
              <CardHeader>
                <CardTitle className="text-lg">AI assistant questions</CardTitle>
                <CardDescription>
                  What students ask. Unanswered ones are content gaps worth writing.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {questions.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No questions logged yet.</p>
                ) : (
                  <ul className="divide-y divide-border">
                    {questions.map((q) => (
                      <li
                        key={q.id}
                        className="flex items-start justify-between gap-4 py-3 text-sm"
                      >
                        <span>{q.question}</span>
                        <Badge variant={q.answered ? "secondary" : "destructive"}>
                          {q.answered ? "answered" : "gap"}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="subscribers">
            <Card className="border-border bg-card shadow-card">
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle className="text-lg">Newsletter subscribers</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => download("subscribers.csv", subscribers)}
                >
                  <Download className="size-4" /> CSV
                </Button>
              </CardHeader>
              <CardContent>
                {subscribers.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No subscribers yet.</p>
                ) : (
                  <ul className="divide-y divide-border">
                    {subscribers.map((s) => (
                      <li key={s.id} className="flex items-center justify-between py-2 text-sm">
                        <span>{s.email}</span>
                        <span className="text-xs text-muted-foreground">
                          {s.source ?? "site"} · {fmt(s.created_at)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity">
            <AuthActivityLog />
          </TabsContent>

          <TabsContent value="access">
            <AdminAccess />
          </TabsContent>

          <TabsContent value="settings">
            <SettingsEditor />
          </TabsContent>

          <TabsContent value="users">
            <Card className="border-border bg-card shadow-card">
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle className="text-lg">User lookup</CardTitle>
                  <CardDescription>
                    Search by name, email, city or marketplace profile to open a full user page.
                  </CardDescription>
                </div>
                <Input
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search a user"
                  className="max-w-xs"
                />
              </CardHeader>
              <CardContent className="space-y-3">
                {userSearch.trim().length < 2 ? (
                  <p className="text-sm text-muted-foreground">Type at least 2 characters.</p>
                ) : userMatches.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No users found.</p>
                ) : (
                  userMatches.map(({ profile, marketplace }) => {
                    const userId = profile?.id ?? marketplace?.user_id;
                    if (!userId) return null;
                    return (
                      <div
                        key={userId}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3"
                      >
                        <div className="min-w-0">
                          <p className="font-medium">
                            {profile?.full_name ?? marketplace?.display_name ?? "Unknown user"}
                          </p>
                          <p className="truncate text-sm text-muted-foreground">
                            {profile?.email ?? "No email"}
                            {marketplace?.phone ? ` · ${marketplace.phone}` : ""}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {profile?.nationality ?? "No nationality"}{" "}
                            {profile?.target_city ? `· ${profile.target_city}` : ""}
                            {marketplace?.verified ? " · Verified seller" : ""}
                            {marketplace?.banned ? " · Banned" : ""}
                          </p>
                        </div>
                        <Button asChild variant="outline">
                          <Link to="/_authenticated/admin/users/$userId" params={{ userId }}>
                            Open user page
                          </Link>
                        </Button>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="housing">
            <AccommodationManager />
          </TabsContent>

          <TabsContent value="marketplace">
            <MarketplaceAdmin />
          </TabsContent>

          <TabsContent value="operations">
            <PlatformOperations />
          </TabsContent>

          <TabsContent value="support">
            <SupportTicketsAdmin />
          </TabsContent>

          <TabsContent value="viewings">
            <RoomViewingAdmin />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
