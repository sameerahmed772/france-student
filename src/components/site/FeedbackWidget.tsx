import { useState } from "react";
import { ThumbsDown, ThumbsUp, Loader2, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

type Stage = "ask" | "comment" | "done";

/**
 * "Was this helpful?" widget. Stores a thumbs up/down (plus optional comment)
 * so content gaps can be reviewed in the admin area.
 */
export function FeedbackWidget({
  contentKey,
  label,
  className,
  compact,
}: {
  contentKey: string;
  label: string;
  className?: string;
  compact?: boolean;
}) {
  const [stage, setStage] = useState<Stage>("ask");
  const [helpful, setHelpful] = useState<boolean | null>(null);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(value: boolean, text?: string) {
    setBusy(true);
    setError(null);
    const { data: auth } = await supabase.auth.getUser();
    const { error: insertError } = await supabase.from("content_feedback").insert({
      content_key: contentKey,
      content_label: label,
      page_path: typeof window === "undefined" ? null : window.location.pathname,
      helpful: value,
      comment: text?.trim() ? text.trim().slice(0, 1000) : null,
      user_id: auth.user?.id ?? null,
    });
    setBusy(false);
    if (insertError) {
      setError("We couldn't record that just now — please try again.");
      return false;
    }
    return true;
  }

  async function vote(value: boolean) {
    setHelpful(value);
    const ok = await save(value);
    if (ok) setStage(value ? "done" : "comment");
  }

  async function submitComment() {
    if (!comment.trim()) {
      setStage("done");
      return;
    }
    const ok = await save(helpful ?? false, comment);
    if (ok) setStage("done");
  }

  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card p-4 shadow-card",
        compact ? "" : "sm:p-5",
        className,
      )}
    >
      {stage === "done" ? (
        <p className="flex items-center gap-2 text-sm font-medium text-success">
          <CheckCircle2 className="size-4" aria-hidden="true" />
          Thanks — your feedback helps us fix the gaps.
        </p>
      ) : stage === "comment" ? (
        <div className="space-y-3">
          <p className="text-sm font-semibold">What was missing or unclear?</p>
          <Textarea
            rows={3}
            value={comment}
            maxLength={1000}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell us what you expected to find here."
            aria-label="What was missing or unclear?"
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={submitComment} disabled={busy}>
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              Send feedback
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setStage("done")} disabled={busy}>
              Skip
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">Was this helpful?</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => vote(true)}
              disabled={busy}
              aria-label="Yes, this was helpful"
            >
              <ThumbsUp className="size-4" aria-hidden="true" />
              Yes
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => vote(false)}
              disabled={busy}
              aria-label="No, this was not helpful"
            >
              <ThumbsDown className="size-4" aria-hidden="true" />
              No
            </Button>
          </div>
        </div>
      )}
      {error ? <p className="mt-2 text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
