import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  LockKeyhole,
  MessageSquare,
  Send,
  SlidersHorizontal,
} from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Ticket = Database["public"]["Tables"]["support_tickets"]["Row"];
type Message = Database["public"]["Tables"]["support_ticket_messages"]["Row"];

export function SupportTicketsAdmin() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [reply, setReply] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");

  async function load() {
    const { data, error } = await supabase
      .from("support_tickets")
      .select("*")
      .order("last_message_at", { ascending: false });
    if (error) {
      toast.error(error.message);
      return;
    }
    setTickets(data ?? []);
  }
  useEffect(() => {
    void load();
  }, []);

  async function selectTicket(ticket: Ticket) {
    setSelected(ticket);
    const { data, error } = await supabase
      .from("support_ticket_messages")
      .select("*")
      .eq("ticket_id", ticket.id)
      .order("created_at");
    if (error) {
      toast.error(error.message);
      return;
    }
    setMessages(data ?? []);
  }
  async function updateStatus(value: string) {
    if (!selected) return;
    const { error } = await supabase
      .from("support_tickets")
      .update({ status: value })
      .eq("id", selected.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    setSelected({ ...selected, status: value });
    setTickets((rows) =>
      rows.map((row) => (row.id === selected.id ? { ...row, status: value } : row)),
    );
    toast.success("Ticket updated");
  }
  async function closeTicket() {
    if (!selected || selected.status === "closed") return;
    await updateStatus("closed");
    toast.success("Ticket closed");
  }
  async function sendReply() {
    if (!selected || !reply.trim()) return;
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      toast.error("Your session has expired. Please sign in again.");
      return;
    }
    const { error } = await supabase
      .from("support_ticket_messages")
      .insert({ ticket_id: selected.id, author_id: auth.user.id, body: reply.trim() });
    if (error) {
      toast.error(error.message);
      return;
    }
    setReply("");
    await selectTicket(selected);
    await load();
    toast.success("Reply sent");
  }
  const visible = tickets.filter(
    (t) =>
      (status === "all" || t.status === status) &&
      (category === "all" || t.category === category) &&
      (!search.trim() || t.subject.toLowerCase().includes(search.trim().toLowerCase())),
  );
  const open = tickets.filter((t) => ["open", "in_progress"].includes(t.status)).length;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-brand/20 bg-gradient-to-br from-brand/10 to-card">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Open queue</p>
            <p className="mt-1 text-3xl font-semibold">{open}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              <Clock3 className="mr-1 inline size-3" />
              Needs attention
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">All tickets</p>
            <p className="mt-1 text-3xl font-semibold">{tickets.length}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              <MessageSquare className="mr-1 inline size-3" />
              Private conversations
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Resolved</p>
            <p className="mt-1 text-3xl font-semibold">
              {tickets.filter((t) => ["resolved", "closed"].includes(t.status)).length}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              <CheckCircle2 className="mr-1 inline size-3" />
              Completed support
            </p>
          </CardContent>
        </Card>
      </div>
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border bg-gradient-to-r from-brand/10 via-card to-card">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-lg">Support command center</CardTitle>
              <CardDescription>
                Respond to verified users with a clear, auditable ticket history.
              </CardDescription>
            </div>
            <Badge>
              <SlidersHorizontal className="mr-1 size-3" />
              Admin workspace
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="grid gap-5 p-0 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="border-b border-border p-4 lg:border-b-0 lg:border-r">
            <div className="flex flex-wrap gap-2">
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tickets"
              />
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="in_progress">In progress</SelectItem>
                  <SelectItem value="waiting_on_user">Waiting</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="visa">Visa & immigration</SelectItem>
                  <SelectItem value="housing">Housing</SelectItem>
                  <SelectItem value="marketplace">Marketplace</SelectItem>
                  <SelectItem value="documents">Documents</SelectItem>
                  <SelectItem value="account">Account</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="mt-4 space-y-2">
              {visible.length === 0 ? (
                <p className="p-4 text-sm text-muted-foreground">No tickets match this queue.</p>
              ) : (
                visible.map((ticket) => (
                  <button
                    key={ticket.id}
                    onClick={() => void selectTicket(ticket)}
                    className={`w-full rounded-xl border p-3 text-left transition hover:border-brand/50 ${selected?.id === ticket.id ? "border-brand bg-brand/5" : "border-border"}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium">
                        #{ticket.ticket_number} · {ticket.subject}
                      </span>
                      <Badge variant={ticket.priority === "urgent" ? "destructive" : "secondary"}>
                        {ticket.priority}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {ticket.category} · {ticket.status.replaceAll("_", " ")} ·{" "}
                      {new Date(ticket.last_message_at).toLocaleString("en-GB")}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>
          <div className="flex min-h-[420px] flex-col p-5">
            {selected ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <p className="font-semibold">{selected.subject}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Ticket #{selected.ticket_number} · {selected.category} · User ID{" "}
                      {selected.user_id.slice(0, 8)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Select value={selected.status} onValueChange={(v) => void updateStatus(v)}>
                      <SelectTrigger className="w-44">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="in_progress">In progress</SelectItem>
                        <SelectItem value="waiting_on_user">Waiting on user</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant="outline"
                      onClick={() => void closeTicket()}
                      disabled={selected.status === "closed"}
                    >
                      <LockKeyhole className="size-4" />
                      {selected.status === "closed" ? "Closed" : "Close ticket"}
                    </Button>
                  </div>
                </div>
                <div className="flex-1 space-y-3 overflow-y-auto py-5">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`max-w-[85%] rounded-2xl p-3 text-sm ${message.author_id === selected.user_id ? "bg-muted" : "ml-auto bg-brand text-brand-foreground"}`}
                    >
                      <p className="whitespace-pre-wrap">{message.body}</p>
                      <p className="mt-1 text-[10px] opacity-70">
                        {new Date(message.created_at).toLocaleString("en-GB")}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <Textarea
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder="Write a professional reply…"
                    className="min-h-24"
                  />
                  <div className="flex justify-end">
                    <Button
                      onClick={() => void sendReply()}
                      className="bg-brand-gradient text-brand-foreground"
                    >
                      <Send className="size-4" /> Send reply
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="m-auto text-center text-sm text-muted-foreground">
                <MessageSquare className="mx-auto mb-2 size-8 opacity-50" />
                Select a ticket from the queue to start.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
