import { useCallback, useEffect, useState } from "react";
import { CalendarCheck, Eye, Loader2, ShieldCheck } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { CONTACT_EMAIL } from "@/lib/tools-data";
import { CONTACT_TEMPLATES, getMailtoLink } from "@/lib/email-templates";
import type { Database } from "@/integrations/supabase/types";

type RoomRequest = Database["public"]["Tables"]["room_viewing_requests"]["Row"];
type RoomRequestSummary = Pick<
  RoomRequest,
  | "id"
  | "request_number"
  | "room_reference"
  | "preferred_date"
  | "status"
  | "service_fee_eur"
  | "created_at"
>;

export function RoomViewingRequest() {
  const { user } = useAuth();
  const [room, setRoom] = useState("");
  const [date, setDate] = useState("");
  const [alternate, setAlternate] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [requests, setRequests] = useState<RoomRequestSummary[]>([]);

  const loadRequests = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("room_viewing_requests")
      .select(
        "id, request_number, room_reference, preferred_date, status, service_fee_eur, created_at",
      )
      .order("created_at", { ascending: false });
    setRequests(data ?? []);
  }, [user]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const today = new Date().toISOString().slice(0, 10);

  async function submit() {
    if (!user) return;
    if (!room.trim()) {
      toast.error("Add the room address, listing link or reference.");
      return;
    }
    if (date && date < today) {
      toast.error("Preferred date cannot be in the past.");
      return;
    }
    if (alternate && alternate < today) {
      toast.error("Alternative date cannot be in the past.");
      return;
    }
    if (date && alternate && alternate < date) {
      toast.error("Alternative date cannot be earlier than your preferred date.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("room_viewing_requests").insert({
      user_id: user.id,
      room_reference: room.trim(),
      preferred_date: date || null,
      alternate_date: alternate || null,
      notes: notes.trim() || null,
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setRoom("");
    setDate("");
    setAlternate("");
    setNotes("");
    await loadRequests();
    toast.success("Room viewing request sent");
    
    // Open email app with pre-filled details
    const mailto = getMailtoLink(CONTACT_EMAIL, CONTACT_TEMPLATES.ROOM_VIEWING, {
      reference: room.trim(),
      date: date || "Not specified",
      alternate: alternate || "Not specified",
      notes: notes.trim() || "No additional notes",
    });
    window.location.href = mailto;
  }

  return (
    <Card className="mt-8 overflow-hidden border-brand/20 bg-gradient-to-br from-brand/10 via-card to-card shadow-card">
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Badge className="mb-3">
              <Eye className="mr-1 size-3" /> New concierge service
            </Badge>
            <CardTitle className="text-2xl">Book a room viewer</CardTitle>
            <CardDescription className="mt-2 max-w-2xl">
              Not in France yet? Request a trusted person to visit a room on your behalf, check the
              essentials and report back with practical notes.
            </CardDescription>
          </div>
          <CalendarCheck className="size-9 text-brand" />
        </div>
      </CardHeader>
      <CardContent>
        {!user ? (
          <div className="rounded-xl border border-border bg-card/70 p-4 text-sm text-muted-foreground">
            Sign in to request a room visit.{" "}
            <Link to="/auth" className="font-medium text-brand underline underline-offset-4">
              Sign in or create an account
            </Link>
            .
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2 md:col-span-3">
                <Label htmlFor="room-reference">Room address, listing link or reference</Label>
                <Input
                  id="room-reference"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  placeholder="Paste the listing link or enter the address"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="viewing-date">Preferred date</Label>
                <Input
                  id="viewing-date"
                  type="date"
                  min={today}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="alternate-date">Alternative date</Label>
                <Input
                  id="alternate-date"
                  type="date"
                  min={date || today}
                  value={alternate}
                  onChange={(e) => setAlternate(e.target.value)}
                />
              </div>
            </div>
            {requests.length ? (
              <div className="space-y-2 border-t border-border pt-4">
                <p className="text-sm font-medium">Your room requests</p>
                {requests.map((request) => (
                  <div
                    key={request.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card/70 p-3 text-sm"
                  >
                    <div>
                      <p className="font-medium">
                        Request #{request.request_number} · {request.room_reference}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {request.preferred_date ? `Preferred ${request.preferred_date} · ` : ""}
                        {request.service_fee_eur != null
                          ? `Fee €${request.service_fee_eur}`
                          : "Fee to be confirmed"}
                      </p>
                    </div>
                    <Badge variant="secondary">{request.status.replaceAll("_", " ")}</Badge>
                  </div>
                ))}
              </div>
            ) : null}
            <div className="space-y-2">
              <Label htmlFor="viewer-notes">What should we check?</Label>
              <Textarea
                id="viewer-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ask us to check light, noise, heating, condition, transport or anything important to you…"
                className="min-h-24"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="size-4 text-brand" /> Service charges may apply. We confirm
                any fee before scheduling.
              </p>
              <Button
                onClick={() => void submit()}
                disabled={busy}
                className="bg-brand-gradient text-brand-foreground"
              >
                {busy ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <CalendarCheck className="size-4" />
                )}{" "}
                Request a room visit
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
