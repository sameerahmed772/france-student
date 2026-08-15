import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { ADMIN_USERS_PAGE_SIZE, filterAndPaginateAdminUsers } from "@/lib/admin-users.shared";

const listSchema = z.object({
  page: z.number().int().min(1).default(1),
  search: z.string().trim().max(100).default(""),
});
const userIdSchema = z.object({ userId: z.string().uuid() });

async function requireAdmin() {
  const request = getRequest();
  const authorization = request?.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) throw new Error("Unauthorized");
  const token = authorization.slice("Bearer ".length);
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) throw new Error("Unauthorized");
  const { data: role, error: roleError } = await supabaseAdmin
    .from("user_roles")
    .select("role")
    .eq("user_id", data.user.id)
    .eq("role", "admin")
    .maybeSingle();
  if (roleError || !role) throw new Error("Forbidden");
  return data.user;
}

async function listAuthUsers() {
  const users = [];
  for (let page = 1; page <= 100; page += 1) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 100 });
    if (error) throw new Error("Unable to load users");
    users.push(...data.users);
    if (data.users.length < 100) break;
  }
  return users;
}

export const listAdminUsers = createServerFn({ method: "POST" })
  .validator((input: unknown) => listSchema.parse(input))
  .handler(async ({ data }) => {
    await requireAdmin();
    const users = await listAuthUsers();
    const normalized = users.map((user) => ({
      id: user.id,
      email: user.email ?? null,
      fullName: String(user.user_metadata?.["full_name"] ?? "").trim(),
      source: user,
    }));
    const paged = filterAndPaginateAdminUsers(normalized, data.page, data.search);
    const authUsersById = new Map(users.map((user) => [user.id, user]));
    const rows = paged.users.flatMap((row) => {
      const user = authUsersById.get(row.id);
      return user ? [user] : [];
    });
    const ids = rows.map((user) => user.id);
    const [{ data: profiles }, { data: roles }] = await Promise.all([
      supabaseAdmin.from("profiles").select("id, email, full_name").in("id", ids),
      supabaseAdmin.from("user_roles").select("user_id, role").in("user_id", ids),
    ]);
    const profileMap = new Map((profiles ?? []).map((profile) => [profile.id, profile]));
    const roleMap = new Map((roles ?? []).map((role) => [role.user_id, role.role]));
    return {
      page: paged.page,
      pageSize: ADMIN_USERS_PAGE_SIZE,
      pageCount: paged.pageCount,
      total: paged.total,
      users: rows.map((user) => ({
        id: user.id,
        email: user.email ?? null,
        fullName: String(
          user.user_metadata?.["full_name"] ?? profileMap.get(user.id)?.full_name ?? "",
        ),
        createdAt: user.created_at,
        emailConfirmedAt: user.email_confirmed_at ?? null,
        role: roleMap.get(user.id) ?? "member",
        hasProfile: profileMap.has(user.id),
      })),
    };
  });

export const getAdminUser = createServerFn({ method: "POST" })
  .validator((input: unknown) => userIdSchema.parse(input))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { data: userData, error } = await supabaseAdmin.auth.admin.getUserById(data.userId);
    if (error || !userData.user) return { found: false as const, userId: data.userId };
    const [{ data: profile }, { data: roles }, { data: activity }] = await Promise.all([
      supabaseAdmin.from("profiles").select("*").eq("id", data.userId).maybeSingle(),
      supabaseAdmin.from("user_roles").select("role").eq("user_id", data.userId),
      supabaseAdmin
        .from("auth_activity")
        .select("id, event, detail, email, created_at")
        .eq("user_id", data.userId)
        .order("created_at", { ascending: false })
        .limit(100),
    ]);
    return {
      found: true as const,
      user: {
        id: userData.user.id,
        email: userData.user.email ?? null,
        createdAt: userData.user.created_at,
        emailConfirmedAt: userData.user.email_confirmed_at ?? null,
        profile,
        roles: (roles ?? []).map((role) => role.role),
        activity: activity ?? [],
      },
    };
  });
