import { getRequest } from "@tanstack/react-start/server";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export async function requireAdmin(accessToken?: string) {
  const request = getRequest();
  const authorization = request?.headers.get("authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : accessToken;
  if (!token) throw new Error("Unauthorized");

  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) throw new Error("Unauthorized");

  const { data: role, error: roleError } = await supabaseAdmin
    .from("user_roles")
    .select("role")
    .eq("user_id", data.user.id)
    .eq("role", "admin")
    .maybeSingle();

  if (roleError) {
    console.error("[requireAdmin] admin role lookup failed", roleError.message);
    throw new Error("Unable to verify admin access");
  }
  if (!role) throw new Error("Forbidden");

  return data.user;
}
