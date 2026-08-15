import { useEffect, useMemo, useState } from "react";
import { Loader2, Save, Search } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { fetchSiteSettings, type SiteSetting } from "@/lib/site-settings";

export function SettingsEditor() {
  const [rows, setRows] = useState<SiteSetting[]>([]);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    void fetchSiteSettings().then((data) => {
      setRows(data);
      setDraft(Object.fromEntries(data.map((r) => [r.key, r.value])));
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.key, r.label, r.value, r.description ?? "", r.category].some((f) =>
        f.toLowerCase().includes(q),
      ),
    );
  }, [rows, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, SiteSetting[]>();
    for (const r of filtered) map.set(r.category, [...(map.get(r.category) ?? []), r]);
    return [...map.entries()];
  }, [filtered]);

  async function save(row: SiteSetting) {
    const value = (draft[row.key] ?? "").trim();
    if (!value) {
      toast.error("Value cannot be empty");
      return;
    }
    setSaving(row.key);
    const { error } = await supabase.from("site_settings").update({ value }).eq("key", row.key);
    setSaving(null);
    if (error) {
      toast.error("Could not save", { description: error.message });
      return;
    }
    setRows((rs) => rs.map((r) => (r.key === row.key ? { ...r, value } : r)));
    toast.success(`${row.label} updated`, { description: "Live everywhere on the site." });
  }

  if (loading) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Loading figures…
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="relative max-w-md">
        <Search
          className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search figures (e.g. resources, navigo, CVEC)"
          className="pl-9"
        />
      </div>

      {grouped.map(([category, items]) => (
        <Card key={category} className="border-border bg-card shadow-card">
          <CardHeader>
            <CardTitle className="text-base capitalize">{category}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {items.map((row) => (
              <div
                key={row.key}
                className="grid gap-2 border-b border-border/60 pb-5 last:border-0 last:pb-0"
              >
                <Label htmlFor={`set-${row.key}`} className="text-sm font-medium">
                  {row.label}
                </Label>
                {row.description ? (
                  <p className="text-xs text-muted-foreground">{row.description}</p>
                ) : null}
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    id={`set-${row.key}`}
                    value={draft[row.key] ?? ""}
                    onChange={(e) => setDraft((d) => ({ ...d, [row.key]: e.target.value }))}
                    className="max-w-[180px]"
                  />
                  <Button
                    size="sm"
                    onClick={() => void save(row)}
                    disabled={saving === row.key || (draft[row.key] ?? "") === row.value}
                  >
                    {saving === row.key ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Save className="size-4" aria-hidden="true" />
                    )}
                    Save
                  </Button>
                  <code className="rounded bg-secondary px-2 py-1 text-xs text-muted-foreground">
                    {row.key}
                  </code>
                  {row.source_url ? (
                    <a
                      href={row.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-brand underline-offset-4 hover:underline"
                    >
                      Official source
                    </a>
                  ) : null}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}

      {grouped.length === 0 ? (
        <p className="text-sm text-muted-foreground">No figures match “{query}”.</p>
      ) : null}
    </div>
  );
}
