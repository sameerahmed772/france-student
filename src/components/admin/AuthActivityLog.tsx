import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { AdminPagination } from "./AdminPagination";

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
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 30;

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("auth_activity")
      .select("id, email, event, detail, created_at")
      .order("created_at", { ascending: false })
      .limit(300);
    setEntries(data ?? []);
    setPage(1);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = entries.slice((page - 1) * pageSize, page * pageSize);

  return (
    <Card className="border-border bg-card shadow-card">
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-lg">Authentication activity</CardTitle>
          <CardDescription>
            Signups, verifications, password resets and admin role changes.
          </CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
          <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading activity…</p>
        ) : entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">No account activity recorded yet.</p>
        ) : (
          <>
            <ul className="divide-y divide-border">
              {visible.map((e) => (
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
              pageCount={Math.max(1, Math.ceil(entries.length / pageSize))}
              total={entries.length}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}
