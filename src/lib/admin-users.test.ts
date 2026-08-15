import assert from "node:assert/strict";
import test from "node:test";

import {
  ADMIN_USERS_PAGE_SIZE,
  filterAndPaginateAdminUsers,
  sortAdminUsers,
  type AdminUserListRecord,
} from "./admin-users.shared.ts";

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
