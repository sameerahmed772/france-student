import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const schema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(4000),
      }),
    )
    .min(1)
    .max(20),
});

export const askAssistant = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => schema.parse(data))
  .handler(async ({ data }) => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) {
      return { ok: false as const, error: "unavailable" };
    }

    const { buildKnowledgeBase } = await import("./knowledge.server");
    const { CONTACT_EMAIL } = await import("./tools-data");

    const system = [
      "You are the France Student Hub assistant, helping international students study, live, work and stay in France.",
      "Answer ONLY from the knowledge base below, which is the content published on this site.",
      "Be concise (max ~120 words), practical, and use short markdown lists when helpful.",
      "Point to the relevant page path on the site (e.g. /visa-immigration, /housing, /tools#budget) when useful.",
      `If the knowledge base does not contain the answer, say you don't have that covered yet and tell the user to email ${CONTACT_EMAIL} (or use the Contact page) for personal guidance. Never invent rules, fees, deadlines or links.`,
      "Always remind the user to confirm official procedures with the official source when the answer involves visas, money or deadlines.",
      "",
      "=== KNOWLEDGE BASE ===",
      buildKnowledgeBase(),
    ].join("\n");

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "google/gemini-3.6-flash",
        messages: [{ role: "system", content: system }, ...data.messages],
      }),
    });

    if (res.status === 429) return { ok: false as const, error: "rate_limited" };
    if (res.status === 402) return { ok: false as const, error: "no_credits" };
    if (!res.ok) return { ok: false as const, error: "upstream" };

    const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const reply = json.choices?.[0]?.message?.content?.trim();
    if (!reply) return { ok: false as const, error: "empty" };
    return { ok: true as const, reply };
  });
