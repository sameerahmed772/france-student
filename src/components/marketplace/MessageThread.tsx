import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Check, CheckCheck } from "lucide-react";
import { useRealtimeMessages } from "@/hooks/useRealtimeMessages";
import { toast } from "sonner";

type MarketplaceLanguage = "en" | "fr";

export function MessageThread({
  listingId,
  userId,
  recipientId,
  language,
}: {
  listingId: string;
  userId: string;
  recipientId: string;
  language: MarketplaceLanguage;
}) {
  const { messages, loading, sendMessage, markRead } = useRealtimeMessages(listingId, userId);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  // Mark unread messages as read
  useEffect(() => {
    messages
      .filter((m) => m.recipient_id === userId && !m.read_at)
      .forEach((m) => void markRead(m.id));
  }, [messages, userId, markRead]);

  async function handleSend() {
    if (!draft.trim()) return;
    setSending(true);
    const { error } = await sendMessage(draft.trim(), recipientId);
    setSending(false);
    if (error) { toast.error(error); return; }
    setDraft("");
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
        {language === "fr" ? "Chargement…" : "Loading…"}
      </div>
    );
  }

  return (
    <div className="flex flex-col rounded-2xl border border-border bg-card shadow-card overflow-hidden">
      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto p-4"
        style={{ maxHeight: "20rem", minHeight: "8rem" }}
      >
        {messages.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {language === "fr"
              ? "Aucun message. Démarrez la conversation !"
              : "No messages yet. Start the conversation!"}
          </p>
        ) : (
          messages.map((msg) => {
            const isMine = msg.sender_id === userId;
            return (
              <div
                key={msg.id}
                className={`flex ${isMine ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    isMine
                      ? "rounded-br-md bg-brand text-brand-foreground"
                      : "rounded-bl-md bg-secondary text-secondary-foreground"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{msg.body}</p>
                  <div className={`mt-1 flex items-center gap-1 text-[10px] ${isMine ? "justify-end opacity-70" : "opacity-50"}`}>
                    <span>
                      {new Intl.DateTimeFormat(language === "fr" ? "fr-FR" : "en-GB", {
                        hour: "2-digit",
                        minute: "2-digit",
                        timeZone: "Europe/Paris",
                      }).format(new Date(msg.created_at))}
                    </span>
                    {isMine ? (
                      msg.read_at ? (
                        <CheckCheck className="size-3" />
                      ) : (
                        <Check className="size-3" />
                      )
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input */}
      <div className="border-t border-border bg-secondary/20 p-3">
        <div className="flex gap-2">
          <Textarea
            rows={1}
            maxLength={2000}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={language === "fr" ? "Écrire un message…" : "Type a message…"}
            className="min-h-10 flex-1 resize-none rounded-xl bg-card text-sm"
          />
          <Button
            size="sm"
            className="shrink-0 gap-1.5 self-end bg-brand-gradient text-brand-foreground"
            onClick={handleSend}
            disabled={sending || !draft.trim()}
          >
            <Send className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
