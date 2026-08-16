import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { AdminPagination } from "./AdminPagination";
import { useServerFn } from "@tanstack/react-start";
import { listAdminActivity } from "@/lib/admin-activity.functions";

type Entry = {
  id: string;
  email: string | null;
  event: string;
  detail: string | null;
  created_at: string;
};

const LABELS: Record<string, string> = {
  signup: "Signup",
  email_verified: "Email verified",
  verification_code_sent: "Verification code sent",
  password_reset_requested: "Password reset requested",
  password_reset_completed: "Password reset completed",
  sign_in_failed: "Sign-in failed",
  role_granted: "Admin role granted by authorized admin",
  role_revoked: "Admin role removed by authorized admin",
};

export function AuthActivityLog() {
  const load = useServerFn(listAdminActivity);
  const [data, setData] = useState<Awaited<ReturnType<typeof load>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void supabase.auth
      .getSession()
      .then(({ data: sessionData, error: sessionError }) => {
        if (sessionError || !sessionData.session) throw new Error("Unauthorized");
        return load({ data: { page, search, accessToken: sessionData.session.access_token } });
      })
      .then((result) => active && setData(result))
      .catch(
        (caught: unknown) =>
          active && setError(caught instanceof Error ? caught.message : "Unable to load activity"),
      )
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [load, page, search]);

  return (
    <Card className="border-border bg-card shadow-card">
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-lg">Authentication activity</CardTitle>
          <CardDescription>
            Signups, verifications, password resets and admin role changes.
          </CardDescription>
        </div>
        <div className="flex gap-2">
          <input
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            placeholder="Search activity"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
          <Button variant="outline" size="sm" onClick={() => setPage(1)} disabled={loading}>
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading activity…</p>
        ) : error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : !data?.entries.length ? (
          <p className="text-sm text-muted-foreground">No account activity recorded yet.</p>
        ) : (
          <>
            <ul className="divide-y divide-border">
              {data.entries.map((e: Entry) => (
                <li
                  key={e.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{e.email ?? "Unknown email"}</p>
                    {e.detail ? (
                      <p className="truncate text-xs text-muted-foreground">{e.detail}</p>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={e.event.includes("failed") ? "destructive" : "secondary"}>
                      {LABELS[e.event] ?? e.event}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {new Date(e.created_at).toLocaleString("en-GB", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            <AdminPagination
              page={page}
              pageCount={data.pageCount}
              total={data.total}
              pageSize={data.pageSize}
              onPageChange={setPage}
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}
