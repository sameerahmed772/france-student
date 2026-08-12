import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2, LogOut, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, useIsAdmin } from "@/hooks/useAuth";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({
    meta: [
      { title: "My account | France Student Hub" },
      { name: "description", content: "Manage your France Student Hub profile, guidance requests and orders." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountPage,
});

type ProfileForm = {
  full_name: string;
  nationality: string;
  study_level: string;
  target_city: string;
  target_intake: string;
};

const EMPTY: ProfileForm = { full_name: "", nationality: "", study_level: "", target_city: "", target_intake: "" };

function AccountPage() {
  const { user } = useAuth();
  const { isAdmin } = useIsAdmin();
  const navigate = useNavigate();
  const [form, setForm] = useState<ProfileForm>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [requests, setRequests] = useState<{ id: string; topic: string | null; status: string; created_at: string; message: string }[]>([]);
  const [orders, setOrders] = useState<{ id: string; plan_name: string; amount_cents: number; currency: string; status: string; created_at: string }[]>([]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      const [{ data: profile }, { data: reqs }, { data: ords }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("contact_requests").select("id, topic, status, created_at, message").order("created_at", { ascending: false }),
        supabase.from("orders").select("id, plan_name, amount_cents, currency, status, created_at").order("created_at", { ascending: false }),
      ]);
      if (!active) return;
      if (profile) {
        setForm({
          full_name: profile.full_name ?? "",
          nationality: profile.nationality ?? "",
          study_level: profile.study_level ?? "",
          target_city: profile.target_city ?? "",
          target_intake: profile.target_intake ?? "",
        });
      }
      setRequests(reqs ?? []);
      setOrders(ords ?? []);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [user]);

  async function save() {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .upsert({ id: user.id, email: user.email ?? null, ...form, updated_at: new Date().toISOString() });
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Profile saved");
  }

  async function signOut() {
    await supabase.auth.signOut();
    toast.success("Signed out");
    void navigate({ to: "/" });
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">My account</h1>
          <p className="mt-1 text-sm text-muted-foreground">{user?.email}</p>
        </div>
        <div className="flex gap-2">
          {isAdmin ? (
            <Button asChild variant="outline">
              <Link to="/admin">
                <ShieldCheck className="size-4" /> Admin
              </Link>
            </Button>
          ) : null}
          <Button variant="outline" onClick={signOut}>
            <LogOut className="size-4" /> Sign out
          </Button>
        </div>
      </div>

      <Card className="mt-8 border-border bg-card shadow-card">
        <CardHeader>
          <CardTitle className="text-lg">Your study profile</CardTitle>
          <CardDescription>We use this to tailor roadmaps, budgets and answers to your situation.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          {(
            [
              ["full_name", "Full name", "Amina D."],
              ["nationality", "Nationality", "India"],
              ["study_level", "Study level", "Master's"],
              ["target_city", "Target city", "Lyon"],
              ["target_intake", "Target intake", "September 2026"],
            ] as const
          ).map(([key, label, placeholder]) => (
            <div key={key} className="space-y-2">
              <Label htmlFor={`p-${key}`}>{label}</Label>
              <Input
                id={`p-${key}`}
                value={form[key]}
                placeholder={placeholder}
                maxLength={120}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              />
            </div>
          ))}
          <div className="sm:col-span-2">
            <Button onClick={save} disabled={saving} className="bg-brand-gradient text-brand-foreground">
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Save profile
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-6 border-border bg-card shadow-card">
        <CardHeader>
          <CardTitle className="text-lg">My guidance requests</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : requests.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No requests yet.{" "}
              <Link to="/contact" className="underline underline-offset-4">
                Ask a question
              </Link>
              .
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {requests.map((r) => (
                <li key={r.id} className="flex items-start justify-between gap-4 py-3">
                  <div>
                    <p className="text-sm font-medium">{r.topic ?? "General"}</p>
                    <p className="line-clamp-2 text-sm text-muted-foreground">{r.message}</p>
                  </div>
                  <Badge variant="secondary">{r.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="mt-6 border-border bg-card shadow-card">
        <CardHeader>
          <CardTitle className="text-lg">My orders</CardTitle>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <p className="text-sm text-muted-foreground">No orders yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {orders.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <span>{o.plan_name}</span>
                  <span className="text-muted-foreground">
                    {(o.amount_cents / 100).toFixed(2)} {o.currency}
                  </span>
                  <Badge variant="secondary">{o.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
