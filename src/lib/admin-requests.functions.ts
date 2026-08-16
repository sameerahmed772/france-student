import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";

import { supabaseAdmin } from "@/integrations/supabase/client.server";

const schema = z.object({
  page: z.number().int().min(1).default(1),
  search: z.string().trim().max(100).default(""),
  status: z.string().max(30).default("all"),
  accessToken: z.string().min(1),
});
const PAGE_SIZE = 15;

async function requireAdmin(accessToken: string) {
  const authorization = getRequest()?.headers.get("authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : accessToken;
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) throw new Error("Unauthorized");
  const { data: role, error: roleError } = await supabaseAdmin
    .from("user_roles")
    .select("role")
    .eq("user_id", data.user.id)
    .eq("role", "admin")
    .maybeSingle();
  if (roleError) {
    console.error("[admin-requests] role lookup failed", roleError.message);
    throw new Error("Unable to verify admin access");
  }
  if (!role) throw new Error("Forbidden");
}

export const listAdminRequests = createServerFn({ method: "POST" })
  .validator((input: unknown) => schema.parse(input))
  .handler(async ({ data }) => {
    await requireAdmin(data.accessToken);
    const from = (data.page - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    let query = supabaseAdmin
      .from("contact_requests")
      .select("id, full_name, email, nationality, topic, plan, message, status, created_at", {
        count: "exact",
      })
      .order("status", { ascending: true })
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(from, to);
    if (data.status !== "all") query = query.eq("status", data.status);
    const term = data.search.replace(/[(),]/g, " ").trim();
    if (term) {
      query = query.or(
        `full_name.ilike.%${term}%,email.ilike.%${term}%,topic.ilike.%${term}%,plan.ilike.%${term}%,nationality.ilike.%${term}%,message.ilike.%${term}%`,
      );
    }
    const { data: rows, count, error } = await query;
    if (error) {
      console.error("[admin-requests] query failed", error.message);
      throw new Error("Unable to load requests");
    }
    const total = count ?? 0;
    return {
      requests: rows ?? [],
      page: data.page,
      pageSize: PAGE_SIZE,
      total,
      pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    };
  });
