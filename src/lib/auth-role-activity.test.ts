import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";

const migration = readFileSync(
  new URL("../../supabase/migrations/20260816140000_fix_auth_role_activity.sql", import.meta.url),
  "utf8",
);
const rolesMigration = readFileSync(
  new URL(
    "../../supabase/migrations/20260812172650_52acf639-63a9-4003-bcfc-f55ca30532c8.sql",
    import.meta.url,
  ),
  "utf8",
);

test("signup and verification functions do not grant admin", () => {
  const newUserBody =
    migration.match(/CREATE OR REPLACE FUNCTION public\.handle_new_user\(\)([\s\S]*?)\$\$;/)?.[1] ??
    "";
  const verifiedBody =
    migration.match(
      /CREATE OR REPLACE FUNCTION public\.handle_user_verified\(\)([\s\S]*?)\$\$;/,
    )?.[1] ?? "";
  assert.match(newUserBody, /'member'/);
  assert.doesNotMatch(newUserBody, /'admin'/);
  assert.doesNotMatch(verifiedBody, /INSERT INTO public\.user_roles/);
});

test("role activity only describes explicit admin-role changes", () => {
  assert.match(migration, /changed_role <> 'admin'/);
  assert.match(migration, /Admin role granted by authorized admin/);
  assert.match(migration, /Admin role removed by authorized admin/);
});

test("admin promotion requires the existing admin RLS policy", () => {
  assert.match(
    rolesMigration,
    /CREATE POLICY "Admins manage roles" ON public\.user_roles FOR ALL TO authenticated USING \(public\.has_role\(auth\.uid\(\),'admin'\)\)/,
  );
  assert.match(rolesMigration, /WITH CHECK \(public\.has_role\(auth\.uid\(\),'admin'\)\)/);
});
