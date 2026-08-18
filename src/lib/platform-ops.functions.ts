import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { requireAdmin } from "@/lib/auth.server";

const loadSchema = z.object({
  accessToken: z.string().min(1),
});

const updateCaseSchema = z.object({
  id: z.string().uuid(),
  status: z.string().max(50),
  adminResponse: z.string().nullable(),
  accessToken: z.string().min(1),
});

export const loadPlatformOperations = createServerFn({ method: "POST" })
  .validator((input: unknown) => loadSchema.parse(input))
  .handler(async ({ data }) => {
    await requireAdmin(data.accessToken);

    const [casesResult, offersResult, searchesResult] = await Promise.all([
      supabaseAdmin.from("guidance_cases").select("*").order("updated_at", { ascending: false }),
      supabaseAdmin
        .from("marketplace_offers")
        .select("*")
        .order("created_at", { ascending: false }),
      supabaseAdmin
        .from("marketplace_saved_searches")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    if (casesResult.error) throw new Error(`Failed to load cases: ${casesResult.error.message}`);
    if (offersResult.error) throw new Error(`Failed to load offers: ${offersResult.error.message}`);
    if (searchesResult.error)
      throw new Error(`Failed to load searches: ${searchesResult.error.message}`);

    return {
      cases: casesResult.data ?? [],
      offers: offersResult.data ?? [],
      searches: searchesResult.data ?? [],
    };
  });

export const updatePlatformCase = createServerFn({ method: "POST" })
  .validator((input: unknown) => updateCaseSchema.parse(input))
  .handler(async ({ data }) => {
    await requireAdmin(data.accessToken);

    const { error } = await supabaseAdmin
      .from("guidance_cases")
      .update({ status: data.status, admin_response: data.adminResponse })
      .eq("id", data.id);

    if (error) {
      throw new Error(`Failed to update guidance case: ${error.message}`);
    }

    return { success: true };
  });
