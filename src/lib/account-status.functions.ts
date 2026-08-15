import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { OWNER_EMAIL } from "./auth-safety";

export { OWNER_EMAIL } from "./auth-safety";

export type AccountStatus = {
  disclosed: boolean;
  exists: boolean;
  verified: boolean;
  admin: boolean;
  email: string;
};

const schema = z.object({ email: z.string().email() });

/**
 * Diagnostic lookup for the login-help flow.
 * Detailed results are only disclosed for the site owner address; every other
 * address gets a non-disclosing response so the endpoint cannot be used to
 * enumerate which emails have accounts here.
 */
export const checkAccountStatus = createServerFn({ method: "POST" })
  .validator((data) => schema.parse(data))
  .handler(async ({ data }): Promise<AccountStatus> => {
    const email = data.email.trim().toLowerCase();
    if (email !== OWNER_EMAIL) {
      return { disclosed: false, exists: false, verified: false, admin: false, email };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    let match: { id: string; email_confirmed_at: string | null } | null = null;
    for (let page = 1; page <= 5 && !match; page += 1) {
      const { data: list, error } = await supabaseAdmin.auth.admin.listUsers({
        page,
        perPage: 200,
      });
      if (error || !list) break;
      const found = list.users.find((u) => (u.email ?? "").toLowerCase() === email);
      if (found) {
        match = { id: found.id, email_confirmed_at: found.email_confirmed_at ?? null };
      }
      if (list.users.length < 200) break;
    }

    if (!match) {
      return { disclosed: true, exists: false, verified: false, admin: false, email };
    }

    const { data: roles } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", match.id);

    return {
      disclosed: true,
      exists: true,
      verified: Boolean(match.email_confirmed_at),
      admin: (roles ?? []).some((r) => r.role === "admin"),
      email,
    };
  });
