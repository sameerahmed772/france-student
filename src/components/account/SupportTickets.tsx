import { useEffect, useState } from "react";
import { LifeBuoy, MessageCircle, Send, UserRoundCheck } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";

type Ticket = {
  id: string;
  ticket_number: number;
  subject: string;
  category: string;
  status: string;
  priority: string;
  created_at: string;
};
type Message = {
  id: string;
  ticket_id: string;
  author_id: string;
  body: string;
  created_at: string;
};

export function SupportTickets({ userId }: { userId: string }) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("general");
  const [priority, setPriority] = useState("normal");
  const [body, setBody] = useState("");
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const { data } = await supabase
      .from("support_tickets" as never)
      .select("id, ticket_number, subject, category, status, priority, created_at")
      .order("updated_at", { ascending: false });
    setTickets((data as Ticket[]) ?? []);
  }

  useEffect(() => {
    void load();
  }, [userId]);

  async function openTicket() {
    if (!subject.trim() || !body.trim())
      return toast.error("Add a subject and describe what you need.");
    setBusy(true);
    const { data: ticket, error } = await supabase
      .from("support_tickets" as never)
      .insert({ user_id: userId, subject: subject.trim(), category, priority })
      .select()
      .single();
    if (error || !ticket) {
      setBusy(false);
      return toast.error(error?.message ?? "Could not open ticket");
    }
    const { error: messageError } = await supabase
      .from("support_ticket_messages" as never)
      .insert({ ticket_id: (ticket as Ticket).id, author_id: userId, body: body.trim() });
    setBusy(false);
    if (messageError) return toast.error(messageError.message);
    setSubject("");
    setCategory("general");
    setPriority("normal");
    setBody("");
    await load();
    toast.success("Support ticket opened");
  }

  async function openConversation(ticket: Ticket) {
    setSelected(ticket);
    const { data, error } = await supabase
      .from("support_ticket_messages" as never)
      .select("*")
      .eq("ticket_id", ticket.id)
      .order("created_at");
    if (error) toast.error(error.message);
    setMessages((data as Message[]) ?? []);
  }

  async function sendReply() {
    if (!selected || !reply.trim()) return;
    const { error } = await supabase
      .from("support_ticket_messages" as never)
      .insert({ ticket_id: selected.id, author_id: userId, body: reply.trim() });
    if (error) return toast.error(error.message);
    setReply("");
    await openConversation(selected);
    await load();
  }

  return (
    <Card className="mt-6 overflow-hidden border-brand/20 bg-card shadow-card">
      <CardHeader className="border-b border-border bg-gradient-to-r from-brand/10 via-card to-card">
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg">
              <LifeBuoy className="size-5 text-brand" /> Priority support
            </CardTitle>
            <CardDescription className="mt-1">
              A private space to get help from the France Student Hub team.
            </CardDescription>
          </div>
          <Badge>
            <UserRoundCheck className="mr-1 size-3" /> Account required
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="grid gap-6 p-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-4">
          <>
            <div className="space-y-2">
              <Label htmlFor="ticket-subject">What can we help with?</Label>
              <Input
                id="ticket-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Help with my housing documents"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ticket-priority">Priority</Label>
              <select
                id="ticket-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ticket-category">Category</Label>
              <select
                id="ticket-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="general">General support</option>
                <option value="visa">Visa & immigration</option>
                <option value="housing">Housing</option>
                <option value="marketplace">Marketplace</option>
                <option value="documents">Documents</option>
                <option value="account">Account</option>
              </select>
            </div>
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Give the team enough context to help quickly…"
              className="min-h-28"
            />
            <Button
              onClick={() => void openTicket()}
              disabled={busy}
              className="w-full bg-brand-gradient text-brand-foreground"
            >
              <Send className="size-4" /> Open ticket
            </Button>
          </>
          <div className="space-y-2">
            <p className="text-sm font-medium">Your tickets</p>
            {tickets.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tickets yet.</p>
            ) : (
              tickets.map((ticket) => (
                <button
                  key={ticket.id}
                  onClick={() => void openConversation(ticket)}
                  className={`w-full rounded-xl border p-3 text-left transition hover:border-brand/50 ${selected?.id === ticket.id ? "border-brand bg-brand/5" : "border-border"}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium">
                      #{ticket.ticket_number} · {ticket.subject}
                    </span>
                    <Badge variant="secondary">{ticket.status.replaceAll("_", " ")}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {ticket.category} · {new Date(ticket.created_at).toLocaleDateString("en-GB")}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
        <div className="flex min-h-72 flex-col rounded-2xl border border-border bg-muted/20 p-4">
          {selected ? (
            <>
              <div className="border-b border-border pb-3">
                <p className="font-medium">
                  #{selected.ticket_number} · {selected.subject}
                </p>
                <p className="text-xs text-muted-foreground">
                  {selected.category} · Conversation with the support team
                </p>
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto py-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`max-w-[85%] rounded-2xl p-3 text-sm ${message.author_id === userId ? "ml-auto bg-brand text-brand-foreground" : "bg-card shadow-sm"}`}
                  >
                    <p className="whitespace-pre-wrap">{message.body}</p>
                    <p className="mt-1 text-[10px] opacity-70">
                      {new Date(message.created_at).toLocaleString("en-GB")}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void sendReply();
                    }
                  }}
                  placeholder={
                    selected.status === "closed" ? "This ticket is closed" : "Reply to this ticket…"
                  }
                  disabled={selected.status === "closed"}
                />
                <Button
                  size="icon"
                  onClick={() => void sendReply()}
                  aria-label="Send reply"
                  disabled={selected.status === "closed"}
                >
                  <MessageCircle className="size-4" />
                </Button>
              </div>
            </>
          ) : (
            <div className="m-auto text-center text-sm text-muted-foreground">
              <MessageCircle className="mx-auto mb-2 size-7 opacity-50" />
              Select a ticket to view the conversation.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
