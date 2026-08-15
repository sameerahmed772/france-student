import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Loader2, Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useServerFn } from "@tanstack/react-start";
import { listAdminUsers } from "@/lib/admin-users.functions";

function pageNumbers(current: number, total: number) {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set([1, total, current, current - 1, current + 1]);
  return [...pages].filter((page) => page > 0 && page <= total).sort((a, b) => a - b);
}

export function AdminUsers() {
  const load = useServerFn(listAdminUsers);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Awaited<ReturnType<typeof load>> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void load({ data: { page, search } })
      .then((result) => {
        if (!active) return;
        setData(result);
        if (result.page !== page) setPage(result.page);
      })
      .catch(
        () => active && setError("Unable to load users. Check your admin access and try again."),
      )
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [load, page, search]);

  const numbers = useMemo(
    () => pageNumbers(data?.page ?? page, data?.pageCount ?? 1),
    [data, page],
  );

  return (
    <Card className="border-border bg-card shadow-card">
      <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-lg">Users</CardTitle>
          <CardDescription>All registered Auth users, sorted A–Z.</CardDescription>
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            className="pl-9"
            value={search}
            placeholder="Search name or email"
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>
      </CardHeader>
      <CardContent>
        {loading ? <Loader2 className="mx-auto my-10 size-5 animate-spin" /> : null}
        {error ? <p className="py-8 text-sm text-destructive">{error}</p> : null}
        {!loading && !error && data?.users.length === 0 ? (
          <p className="py-8 text-sm text-muted-foreground">No users found.</p>
        ) : null}
        {!loading && !error && data?.users.length ? (
          <>
            <div className="divide-y divide-border">
              {data.users.map((user) => (
                <div
                  key={user.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {user.fullName || user.email || "Unknown user"}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                      {user.email ?? "No email"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(user.createdAt).toLocaleDateString("en-GB")} ·{" "}
                      {user.hasProfile ? "Profile" : "Profile not found"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge>{user.role}</Badge>
                    <Badge variant="secondary">
                      {user.emailConfirmedAt ? "Verified" : "Unverified"}
                    </Badge>
                    <Button asChild size="sm" variant="outline">
                      <Link to="/admin/users/$userId" params={{ userId: user.id }}>
                        Open user
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            {data.pageCount > 1 ? (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={data.page === 1}
                  onClick={() => setPage(data.page - 1)}
                >
                  Previous
                </Button>
                {numbers.map((number, index) => (
                  <span key={number} className="flex items-center gap-2">
                    {index > 0 && number - numbers[index - 1]! > 1 ? (
                      <span className="text-muted-foreground">…</span>
                    ) : null}
                    <Button
                      variant={number === data.page ? "default" : "outline"}
                      size="sm"
                      onClick={() => setPage(number)}
                    >
                      {number}
                    </Button>
                  </span>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={data.page === data.pageCount}
                  onClick={() => setPage(data.page + 1)}
                >
                  Next
                </Button>
              </div>
            ) : null}
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}
