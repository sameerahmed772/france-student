import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, Plus, Save, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Row = Database["public"]["Tables"]["accommodation_listings"]["Row"] & {
  intake: "september" | "february";
};

const EMPTY = {
  title: "",
  city: "",
  region: "",
  address: "",
  price_eur: 0,
  agency_fee_eur: "",
  caf_eligible: false,
  domicile_provided: false,
  visale_accepted: false,
  minimum_stay_months: 1,
  description: "",
  amenities: "",
  contact_name: "",
  contact_email: "",
  website_url: "",
  is_active: true,
  intake: "september" as "september" | "february",
};

export function AccommodationManager() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState<string | null>("new");
  const [draft, setDraft] = useState({ ...EMPTY });

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("accommodation_listings")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setRows((data as Row[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const current = useMemo(
    () => (editing === "new" ? null : (rows.find((row) => row.id === editing) ?? null)),
    [editing, rows],
  );

  useEffect(() => {
    if (!current) return;
    setDraft({
      title: current.title,
      city: current.city,
      region: current.region,
      address: current.address,
      price_eur: current.price_eur,
      agency_fee_eur: current.agency_fee_eur?.toString() ?? "",
      caf_eligible: current.caf_eligible,
      domicile_provided: current.domicile_provided,
      visale_accepted: current.visale_accepted,
      minimum_stay_months: current.minimum_stay_months,
      description: current.description,
      amenities: current.amenities.join(", "),
      contact_name: current.contact_name ?? "",
      contact_email: current.contact_email ?? "",
      website_url: current.website_url ?? "",
      is_active: current.is_active,
      intake: current.intake,
    });
  }, [current]);

  async function handleUpload(file: File) {
    setUploading(true);
    const path = `${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
    const { error } = await supabase.storage.from("accommodation-photos").upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });
    setUploading(false);
    if (error) {
      toast.error(error.message);
      return null;
    }
    const { data } = supabase.storage.from("accommodation-photos").getPublicUrl(path);
    return data.publicUrl;
  }

  async function save() {
    if (!draft.title || !draft.city || !draft.region || !draft.address || !draft.description) {
      toast.error("Fill in the required fields first.");
      return;
    }
    setSaving(true);
    const payload = {
      title: draft.title,
      city: draft.city,
      region: draft.region,
      address: draft.address,
      price_eur: Number(draft.price_eur || 0),
      agency_fee_eur: draft.agency_fee_eur ? Number(draft.agency_fee_eur) : null,
      caf_eligible: draft.caf_eligible,
      domicile_provided: draft.domicile_provided,
      visale_accepted: draft.visale_accepted,
      minimum_stay_months: Number(draft.minimum_stay_months || 1),
      description: draft.description,
      amenities: draft.amenities
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      contact_name: draft.contact_name.trim() || null,
      contact_email: draft.contact_email.trim() || null,
      website_url: draft.website_url.trim() || null,
      is_active: draft.is_active,
      intake: draft.intake,
    };

    const query =
      editing && editing !== "new"
        ? supabase.from("accommodation_listings").update(payload).eq("id", editing)
        : supabase.from("accommodation_listings").insert(payload);
    const { error } = await query;
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(editing && editing !== "new" ? "Listing updated" : "Listing added");
    setDraft({ ...EMPTY });
    setEditing("new");
    void load();
  }

  async function remove(id: string) {
    const { error } = await supabase.from("accommodation_listings").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Listing removed");
    void load();
  }

  const stats = [
    { label: "Listings", value: rows.length },
    { label: "CAF eligible", value: rows.filter((row) => row.caf_eligible).length },
    { label: "Visale ready", value: rows.filter((row) => row.visale_accepted).length },
    { label: "Active", value: rows.filter((row) => row.is_active).length },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-border bg-card shadow-card">
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <p className="mt-1 text-2xl font-semibold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-border bg-card shadow-card">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-lg">
            {editing === "new" ? "Add accommodation" : "Edit accommodation"}
          </CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditing("new")}>
              <Plus className="size-4" />
              New listing
            </Button>
            <Button onClick={() => void save()} disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              Save
            </Button>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input
              value={draft.title}
              onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label>City</Label>
            <Input
              value={draft.city}
              onChange={(e) => setDraft((d) => ({ ...d, city: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label>Region</Label>
            <Input
              value={draft.region}
              onChange={(e) => setDraft((d) => ({ ...d, region: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label>Address</Label>
            <Input
              value={draft.address}
              onChange={(e) => setDraft((d) => ({ ...d, address: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label>Monthly rent (€)</Label>
            <Input
              type="number"
              value={draft.price_eur}
              onChange={(e) => setDraft((d) => ({ ...d, price_eur: Number(e.target.value) }))}
            />
          </div>
          <div className="space-y-2">
            <Label>Middleman service fee paid by seller (€)</Label>
            <Input
              value={draft.agency_fee_eur}
              onChange={(e) => setDraft((d) => ({ ...d, agency_fee_eur: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label>Minimum stay (months)</Label>
            <Input
              type="number"
              min={1}
              value={draft.minimum_stay_months}
              onChange={(e) =>
                setDraft((d) => ({ ...d, minimum_stay_months: Number(e.target.value) }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label>Student intake</Label>
            <select
              value={draft.intake}
              onChange={(e) =>
                setDraft((d) => ({ ...d, intake: e.target.value as "september" | "february" }))
              }
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="september">September / Septembre</option>
              <option value="february">February / Février</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>Website URL</Label>
            <Input
              value={draft.website_url}
              onChange={(e) => setDraft((d) => ({ ...d, website_url: e.target.value }))}
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label>Description</Label>
            <Textarea
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label>Amenities, separated by commas</Label>
            <Input
              value={draft.amenities}
              onChange={(e) => setDraft((d) => ({ ...d, amenities: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label>Contact name</Label>
            <Input
              value={draft.contact_name}
              onChange={(e) => setDraft((d) => ({ ...d, contact_name: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label>Contact email</Label>
            <Input
              value={draft.contact_email}
              onChange={(e) => setDraft((d) => ({ ...d, contact_email: e.target.value }))}
            />
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-border p-4">
            <Checkbox
              checked={draft.caf_eligible}
              onCheckedChange={(checked) =>
                setDraft((d) => ({ ...d, caf_eligible: checked === true }))
              }
            />
            <Label>CAF eligible</Label>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-border p-4">
            <Checkbox
              checked={draft.domicile_provided}
              onCheckedChange={(checked) =>
                setDraft((d) => ({ ...d, domicile_provided: checked === true }))
              }
            />
            <Label>Domicile provided</Label>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-border p-4">
            <Checkbox
              checked={draft.visale_accepted}
              onCheckedChange={(checked) =>
                setDraft((d) => ({ ...d, visale_accepted: checked === true }))
              }
            />
            <Label>Visale accepted</Label>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-border p-4">
            <Checkbox
              checked={draft.is_active}
              onCheckedChange={(checked) =>
                setDraft((d) => ({ ...d, is_active: checked === true }))
              }
            />
            <Label>Active listing</Label>
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label>Upload photos</Label>
            <Input
              type="file"
              accept="image/*"
              multiple
              onChange={async (e) => {
                const files = Array.from(e.target.files ?? []);
                if (files.length === 0) return;
                const urls: string[] = [];
                for (const file of files) {
                  const url = await handleUpload(file);
                  if (url) urls.push(url);
                }
                if (urls.length) {
                  toast.success(`Uploaded ${urls.length} photo${urls.length > 1 ? "s" : ""}`);
                  if (editing && editing !== "new") {
                    const { data } = await supabase
                      .from("accommodation_listings")
                      .select("image_urls")
                      .eq("id", editing)
                      .single();
                    const next = [...((data?.image_urls as string[]) ?? []), ...urls];
                    await supabase
                      .from("accommodation_listings")
                      .update({ image_urls: next })
                      .eq("id", editing);
                    void load();
                  } else {
                    toast("Finish the listing first, then upload photos after saving.");
                  }
                }
                e.currentTarget.value = "";
              }}
              disabled={uploading}
            />
            <p className="text-xs text-muted-foreground">
              {uploading
                ? "Uploading…"
                : "Photos are uploaded only by admins and stored in Supabase Storage."}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading accommodation listings…</p>
        ) : (
          rows.map((row) => (
            <Card key={row.id} className="border-border bg-card shadow-card">
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{row.title}</h3>
                    {row.is_active ? (
                      <Badge>Active</Badge>
                    ) : (
                      <Badge variant="secondary">Hidden</Badge>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {row.city}, {row.region} · {row.price_eur} EUR · {row.address}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => setEditing(row.id)}>
                    Edit
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => remove(row.id)}>
                    <Trash2 className="size-4" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
