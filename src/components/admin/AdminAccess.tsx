import { useCallback, useEffect, useState } from "react";
import { Loader2, ShieldCheck, ShieldX } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

type Row = { id: string; email: string | null; full_name: string | null; isAdmin: boolean };

export function AdminAccess() {
  const { user } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [pending, setPending] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const [{ data: profiles }, { data: roles }] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, email, full_name")
        .order("created_at", { ascending: false }),
      supabase.from("user_roles").select("user_id, role").eq("role", "admin"),
    ]);
    const adminIds = new Set((roles ?? []).map((r) => r.user_id));
    setRows((profiles ?? []).map((p) => ({ ...p, isAdmin: adminIds.has(p.id) })));
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const adminCount = rows.filter((r) => r.isAdmin).length;

  async function grant(row: Row) {
    setPending(row.id);
    const { error } = await supabase.from("user_roles").insert({ user_id: row.id, role: "admin" });
    setPending(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Admin access granted to ${row.email ?? "this account"}`);
    void load();
  }

  async function revoke(row: Row) {
    if (row.id === user?.id) {
      toast.error("You cannot remove your own admin access — ask another admin to do it.");
      return;
    }
    if (adminCount <= 1) {
      toast.error("At least one admin must remain.");
      return;
    }
    setPending(row.id);
    const { error } = await supabase
      .from("user_roles")
      .delete()
      .eq("user_id", row.id)
      .eq("role", "admin");
    setPending(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Admin access removed from ${row.email ?? "this account"}`);
    void load();
  }

  const term = query.trim().toLowerCase();
  const filtered = rows.filter(
    (r) =>
      !term ||
      [r.email, r.full_name].filter(Boolean).some((v) => String(v).toLowerCase().includes(term)),
  );

  return (
    <Card className="border-border bg-card shadow-card">
      <CardHeader>
        <CardTitle className="text-lg">Admin access</CardTitle>
        <CardDescription>
          Grant or remove dashboard access. Admin rights are only ever applied to verified accounts,
          and the last remaining admin cannot be removed.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Input
          placeholder="Search by email or name"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading accounts…</p>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground">No accounts match.</p>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{row.email ?? "Unknown email"}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {row.full_name ?? "No name"}
                    {row.id === user?.id ? " · you" : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {row.isAdmin ? <Badge>Admin</Badge> : <Badge variant="secondary">Member</Badge>}
                  {row.isAdmin ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={pending === row.id || row.id === user?.id || adminCount <= 1}
                      onClick={() => void revoke(row)}
                    >
                      {pending === row.id ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <ShieldX className="size-4" />
                      )}
                      Remove admin
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={pending === row.id}
                      onClick={() => void grant(row)}
                    >
                      {pending === row.id ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <ShieldCheck className="size-4" />
                      )}
                      Make admin
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
