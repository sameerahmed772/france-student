import { strict as assert } from "node:assert";
import test from "node:test";
import { selectSupabaseTokenHash } from "./supabase-email-hook.ts";

test("falls back to token_hash when token_hash_new is empty", () => {
  assert.equal(selectSupabaseTokenHash("", "signup-hash"), "signup-hash");
  assert.equal(selectSupabaseTokenHash("", "recovery-hash"), "recovery-hash");
});

test("prefers a non-empty token_hash_new", () => {
  assert.equal(selectSupabaseTokenHash("new-hash", "old-hash"), "new-hash");
});
