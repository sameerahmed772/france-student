import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  Bot,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  User,
  X,
} from "lucide-react";
import ReactMarkdown from "react-markdown";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { askAssistant } from "@/lib/chat.functions";
import { CONTACT_EMAIL } from "@/lib/tools-data";
import { CONTACT_TEMPLATES, getMailtoLink } from "@/lib/email-templates";
import { cn } from "@/lib/utils";

type Message = {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  uncertain?: boolean;
};

const GREETING: Message = {
  role: "assistant",
  content:
    "Hi, I can help you find your next step for studying and living in France. Ask about visas, housing, budgets, scholarships or your country route, and I’ll point you to the relevant guides.",
};

const SUGGESTIONS = [
  "How do I validate my VLS-TS?",
  "What budget do I need in Lyon?",
  "Which scholarships fit a Master's student?",
  "How do Visale and DossierFacile work together?",
  "What should I do in my first week in France?",
  "How do I renew my student residence permit?",
];

export function AIChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [busy, setBusy] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const ask = useServerFn(askAssistant);

  useEffect(() => {
    const el = viewportRef.current?.querySelector("[data-radix-scroll-area-viewport]");
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busy, open]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy) return;
    const next = [...messages, { role: "user" as const, content: question }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const result = await ask({
        data: {
          messages: next
            .filter((m) => m !== GREETING)
            .slice(-12)
            .map((m) => ({ role: m.role, content: m.content })),
        },
      });
      setMessages((prev) => [
        ...prev,
        result.ok
          ? {
              role: "assistant" as const,
              content: result.reply,
              sources: result.sources,
              uncertain: result.uncertain,
            }
          : {
              role: "assistant" as const,
              content: `I can't reach the assistant right now. Please email us at ${CONTACT_EMAIL} and we'll answer personally.`,
              uncertain: true,
            },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Something went wrong on my side. Email ${CONTACT_EMAIL} and a human will get back to you.`,
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function resetChat() {
    setMessages([GREETING]);
    setInput("");
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end print:hidden">
      {open ? (
        <Card className="animate-in fade-in zoom-in-95 slide-in-from-bottom-4 mb-3 flex w-[min(420px,calc(100vw-2.5rem))] flex-col glass-strong shadow-lift duration-300">
          <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border/20 px-4 py-3 bg-brand/5">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-brand-gradient text-brand-foreground">
                <Bot className="size-4" aria-hidden="true" />
              </span>
              <div>
                <CardTitle className="text-sm">Hub assistant</CardTitle>
                <p className="text-xs text-muted-foreground">
                  Clear answers, linked to the relevant guides
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 1 ? (
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  onClick={resetChat}
                  aria-label="Start a new chat"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                </Button>
              ) : null}
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
              >
                <X className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <ScrollArea ref={viewportRef} className="h-[min(380px,50vh)] px-4 py-4">
              <div className="space-y-4">
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={cn("flex gap-2.5", m.role === "user" && "flex-row-reverse")}
                  >
                    <span
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-full",
                        m.role === "user" ? "bg-secondary" : "bg-brand-soft text-brand",
                      )}
                      aria-hidden="true"
                    >
                      {m.role === "user" ? (
                        <User className="size-3.5" />
                      ) : (
                        <Bot className="size-3.5" />
                      )}
                    </span>
                    <div
                      className={cn(
                        "max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                        m.role === "user" ? "bg-brand text-brand-foreground" : "bg-muted",
                      )}
                    >
                      {m.role === "assistant" ? (
                        <div className="space-y-2 [&_a]:underline [&_li]:ml-4 [&_li]:list-disc [&_ol_li]:list-decimal [&_strong]:font-semibold">
                          <ReactMarkdown>{m.content}</ReactMarkdown>

                          {m.sources && m.sources.length > 0 ? (
                            <div className="space-y-1 pt-1">
                              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                Sources on this site
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {m.sources.map((s) => (
                                  <Link
                                    key={s}
                                    to={s as "/"}
                                    onClick={() => setOpen(false)}
                                    className="rounded-full border border-border bg-card px-2 py-0.5 text-[11px] font-medium text-brand no-underline hover:bg-secondary"
                                  >
                                    {s}
                                  </Link>
                                ))}
                              </div>
                            </div>
                          ) : null}

                          {m.uncertain ? (
                            <div className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/5 p-3 text-[11px] leading-relaxed text-foreground/90">
                              <AlertTriangle
                                className="mt-0.5 size-3.5 shrink-0 text-warning"
                                aria-hidden="true"
                              />
                              <div className="space-y-1">
                                <p className="font-bold uppercase tracking-tight text-warning-foreground">Disclaimer</p>
                                <p>
                                  This is general information, not legal, immigration or medical
                                  advice. Requirements can change, so check the official source or{" "}
                                  <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-brand underline hover:text-brand/80">email us</a> for personal
                                  guidance.
                                </p>
                              </div>
                            </div>
                          ) : null}
                        </div>
                      ) : (
                        m.content
                      )}
                    </div>
                  </div>
                ))}

                {messages.length === 1 ? (
                  <div className="space-y-2 pt-1">
                    <p className="text-xs font-medium text-muted-foreground">
                      Popular starting points
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {SUGGESTIONS.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => void send(s)}
                          className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {busy ? (
                  <div className="flex gap-2.5" aria-live="polite">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                      <Bot className="size-3.5" aria-hidden="true" />
                    </span>
                    <span className="flex items-center gap-1 rounded-2xl bg-muted px-3.5 py-3">
                      <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/50" />
                      <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:0.15s]" />
                      <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:0.3s]" />
                    </span>
                  </div>
                ) : null}
              </div>
            </ScrollArea>
          </CardContent>

          <CardFooter className="flex-col items-stretch gap-2 border-t border-border/20 p-3 bg-muted/30">
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void send(input);
              }}
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your next step…"
                aria-label="Ask the assistant a question"
                className="h-9"
              />
              <Button
                type="submit"
                size="icon"
                className="size-9 shrink-0 bg-brand text-brand-foreground"
                disabled={busy || !input.trim()}
              >
                <Send className="size-4" aria-hidden="true" />
                <span className="sr-only">Send</span>
              </Button>
            </form>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Informational only. Not covered here?{" "}
              <a 
                href={getMailtoLink(CONTACT_EMAIL, CONTACT_TEMPLATES.AI_HANDOFF, {
                  topic: "Assistant Inquiry",
                  question: messages[messages.length - 1]?.content || "N/A",
                  context: "Inquiry via AI Hub Assistant"
                })} 
                className="underline"
              >
                Email us
              </a>
              .
            </p>
          </CardFooter>
        </Card>
      ) : null}

      <Button
        size="lg"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close assistant" : "Open assistant"}
        className="relative size-14 rounded-full bg-brand-gradient p-0 text-brand-foreground shadow-lift transition-transform hover:scale-105"
      >
        {open ? (
          <X className="size-6" aria-hidden="true" />
        ) : (
          <MessageSquare className="size-6" aria-hidden="true" />
        )}
        {!open ? (
          <Sparkles
            className="absolute -right-0.5 -top-0.5 size-4 text-accent"
            aria-hidden="true"
          />
        ) : null}
      </Button>
    </div>
  );
}
