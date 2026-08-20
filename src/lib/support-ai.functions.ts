import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth.server";

const analyzeSchema = z.object({
  requestId: z.string().uuid(),
  message: z.string(),
  accessToken: z.string(),
});

export const analyzeSupportRequest = createServerFn({ method: "POST" })
  .validator((input: unknown) => analyzeSchema.parse(input))
  .handler(async ({ data }) => {
    await requireAdmin(data.accessToken);
    
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) throw new Error("AI Assistant unavailable");

    const system = `You are a support agent assistant for France Student Hub.
Analyze the incoming student inquiry and provide:
1. A list of relevant tags (max 3).
2. A suggested professional reply draft.

Context: The platform helps international students with visas, housing, and applications in France.

Response format: JSON object with "tags" (string array) and "suggestedReply" (string).`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "google/gemini-1.5-flash-latest",
        messages: [
          { role: "system", content: system },
          { role: "user", content: data.message }
        ],
        response_format: { type: "json_object" }
      }),
    });

    if (!res.ok) throw new Error("AI analysis failed");

    const json = await res.json();
    const result = JSON.parse(json.choices[0].message.content);

    return {
      tags: result.tags || [],
      suggestedReply: result.suggestedReply || ""
    };
  });
