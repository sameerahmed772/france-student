import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { requireAdmin } from "@/lib/auth.server";

const schema = z.object({
  page: z.number().int().min(1).default(1),
  search: z.string().trim().max(100).default(""),
  status: z.string().max(30).default("all"),
  priority: z.string().max(20).default("all"),
  accessToken: z.string().min(1),
});
const PAGE_SIZE = 15;
const updateSchema = z.object({
  id: z.string().uuid(),
  status: z.string().max(30).optional(),
  priority: z.string().max(20).optional(),
  admin_notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
  assigned_to: z.string().uuid().nullable().optional(),
  is_escalated: z.boolean().optional(),
  escalation_reason: z.string().optional(),
  accessToken: z.string().min(1),
});

export const listAdmins = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({ accessToken: z.string() }).parse(input))
  .handler(async ({ data }) => {
    await requireAdmin(data.accessToken);
    const { data: roles } = await supabaseAdmin
      .from("user_roles")
      .select("user_id")
      .eq("role", "admin");

    const userIds = roles?.map(r => r.user_id) || [];
    if (userIds.length === 0) return [];

    const { data: admins, error } = await supabaseAdmin
      .from("profiles")
      .select("id, email, full_name")
      .in("id", userIds);

    if (error) throw new Error("Failed to load admins");
    return admins;
  });

export const getRequestTimeline = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({ id: z.string().uuid(), accessToken: z.string() }).parse(input))
  .handler(async ({ data }) => {
    await requireAdmin(data.accessToken);
    const { data: timeline, error } = await supabaseAdmin
      .from("request_timeline")
      .select("*")
      .eq("request_id", data.id)
      .order("created_at", { ascending: false });

    if (error) throw new Error("Failed to load timeline");
    return timeline;
  });

export const listAdminRequests = createServerFn({ method: "POST" })
  .validator((input: unknown) => schema.parse(input))
  .handler(async ({ data }) => {
    await requireAdmin(data.accessToken);
    const from = (data.page - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    let query = supabaseAdmin
      .from("contact_requests")
      .select(
        "id, full_name, email, nationality, topic, plan, message, status, priority, tags, admin_notes, assigned_to, created_at, last_activity_at, sla_deadline, is_escalated, escalation_reason",
        {
          count: "exact",
        },
      )
      .order("is_escalated", { ascending: false })
      .order("sla_deadline", { ascending: true, nullsFirst: false })
      .order("last_activity_at", { ascending: false })
      .range(from, to);

    if (data.status !== "all") query = query.eq("status", data.status);
    if (data.priority !== "all") query = query.eq("priority", data.priority);

    const term = data.search.replace(/[(),]/g, " ").trim();
    if (term) {
      query = query.or(
        `full_name.ilike.%${term}%,email.ilike.%${term}%,topic.ilike.%${term}%,plan.ilike.%${term}%,nationality.ilike.%${term}%,message.ilike.%${term}%,admin_notes.ilike.%${term}%`,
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

export const updateAdminRequest = createServerFn({ method: "POST" })
  .validator((input: unknown) => updateSchema.parse(input))
  .handler(async ({ data }) => {
    await requireAdmin(data.accessToken);

    const updateData: any = {};
    if (data.status !== undefined) updateData.status = data.status;
    if (data.priority !== undefined) updateData.priority = data.priority;
    if (data.admin_notes !== undefined) updateData.admin_notes = data.admin_notes;
    if (data.tags !== undefined) updateData.tags = data.tags;
    if (data.assigned_to !== undefined) updateData.assigned_to = data.assigned_to;
    if (data.is_escalated !== undefined) updateData.is_escalated = data.is_escalated;
    if (data.escalation_reason !== undefined) updateData.escalation_reason = data.escalation_reason;

    const { error } = await supabaseAdmin
      .from("contact_requests")
      .update(updateData)
      .eq("id", data.id);

    if (error) {
      console.error("[admin-requests] update failed", error.message);
      throw new Error("Unable to update request");
    }
    return { success: true };
  });
