import assert from "node:assert/strict";
import test from "node:test";

import {
  ADMIN_USERS_PAGE_SIZE,
  filterAndPaginateAdminUsers,
  sortAdminUsers,
  type AdminUserListRecord,
} from "./admin-users.shared.ts";
import { readFileSync } from "node:fs";

const user = (id: string, email: string | null, fullName = ""): AdminUserListRecord => ({
  id,
  email,
  fullName,
});

test("sorts by display name, then email fallback, then stable id", () => {
  const sorted = sortAdminUsers([
    user("2", "z@example.com", "Zoe"),
    user("3", "a@example.com"),
    user("1", "b@example.com"),
    user("4", "a@example.com"),
    user("5", "a@example.com", "Alice"),
  ]);
  assert.deepEqual(
    sorted.map((item) => item.id),
    ["3", "4", "5", "1", "2"],
  );
});

test("paginates at twenty users and clamps invalid pages", () => {
  const users = Array.from({ length: ADMIN_USERS_PAGE_SIZE + 1 }, (_, index) =>
    user(String(index), `${String(index).padStart(2, "0")}@example.com`),
  );
  const first = filterAndPaginateAdminUsers(users, 1, "");
  const last = filterAndPaginateAdminUsers(users, 99, "");
  assert.equal(first.users.length, ADMIN_USERS_PAGE_SIZE);
  assert.equal(first.pageCount, 2);
  assert.equal(last.page, 2);
  assert.equal(last.users.length, 1);
});

test("search filters before pagination and preserves deterministic ordering", () => {
  const result = filterAndPaginateAdminUsers(
    [user("2", "zoe@example.com", "Zoe"), user("1", "alice@example.com", "Alice")],
    1,
    "EXAMPLE.COM",
  );
  assert.equal(result.total, 2);
  assert.deepEqual(
    result.users.map((item) => item.id),
    ["1", "2"],
  );
});

test("the users endpoint requires a caller token and keeps admin authorization server-side", () => {
  const source = readFileSync(new URL("./admin-users.functions.ts", import.meta.url), "utf8");
  const authSource = readFileSync(new URL("./auth.server.ts", import.meta.url), "utf8");
  assert.match(source, /accessToken: z\.string\(\)\.min\(1\)/);
  assert.match(source, /requireAdmin\(data\.accessToken\)/);
  assert.match(authSource, /supabaseAdmin\.auth\.getUser\(token\)/);
  assert.match(authSource, /\.eq\("role", "admin"\)/);
  assert.match(source, /profilesError|rolesError/);
  assert.doesNotMatch(source, /SUPABASE_SERVICE_ROLE_KEY/);
});

test("authentication activity uses a server-side counted range query", () => {
  const source = readFileSync(new URL("./admin-activity.functions.ts", import.meta.url), "utf8");
  assert.match(source, /\.from\("auth_activity"\)/);
  assert.match(source, /count: "exact"/);
  assert.match(source, /\.range\(from, to\)/);
  assert.match(source, /created_at.*ascending: false/);
  assert.match(source, /requireAdmin\(data\.accessToken\)/);
});

test("requests use server-side filtering, sorting, counts, and ranges", () => {
  const source = readFileSync(new URL("./admin-requests.functions.ts", import.meta.url), "utf8");
  assert.match(source, /\.from\("contact_requests"\)/);
  assert.match(source, /count: "exact"/);
  assert.match(source, /\.range\(from, to\)/);
  assert.match(source, /\.eq\("status", data\.status\)/);
  assert.match(source, /created_at.*ascending: false/);
  assert.match(source, /requireAdmin\(data\.accessToken\)/);
});
