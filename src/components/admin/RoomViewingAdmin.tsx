/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { Eye, Save } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";

export function RoomViewingAdmin() {
  const [rows, setRows] = useState<any[]>([]);
  async function load() {
    const { data, error } = await (supabase as any)
      .from("room_viewing_requests")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    else setRows(data ?? []);
  }
  useEffect(() => {
    void load();
  }, []);
  async function update(id: string, values: Record<string, unknown>) {
    const { error } = await (supabase as any)
      .from("room_viewing_requests")
      .update(values)
      .eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Room viewing request updated");
      await load();
    }
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Eye className="size-5 text-brand" /> Room viewing requests
        </CardTitle>
        <CardDescription>
          Coordinate visits and confirm any service charge before scheduling.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No room viewing requests yet.</p>
        ) : (
          rows.map((row) => (
            <div
              key={row.id}
              className="grid gap-3 rounded-xl border border-border p-4 lg:grid-cols-[1fr_auto_auto_auto]"
            >
              <div>
                <p className="font-medium">
                  Request #{row.request_number} · {row.room_reference}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Requested {new Date(row.created_at).toLocaleString("en-GB")}
                  {row.preferred_date ? ` · Preferred ${row.preferred_date}` : ""}
                </p>
                {row.notes ? (
                  <p className="mt-2 text-sm text-muted-foreground">{row.notes}</p>
                ) : null}
              </div>
              <Select
                value={row.status}
                onValueChange={(value) => void update(row.id, { status: value })}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["new", "reviewing", "scheduled", "completed", "rejected", "cancelled"].map(
                    (value) => (
                      <SelectItem key={value} value={value}>
                        {value.replaceAll("_", " ")}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">Fee €</Badge>
                <Input
                  className="w-24"
                  type="number"
                  min="0"
                  placeholder="TBD"
                  defaultValue={row.service_fee_eur ?? ""}
                  onBlur={(e) => {
                    const value = e.target.value ? Number(e.target.value) : null;
                    if (value !== row.service_fee_eur)
                      void update(row.id, { service_fee_eur: value });
                  }}
                />
              </div>
              <Button
                variant="outline"
                onClick={() => void update(row.id, { status: "scheduled" })}
              >
                <Save className="size-4" /> Schedule
              </Button>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
