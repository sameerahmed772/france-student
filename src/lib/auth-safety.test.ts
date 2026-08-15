import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  canUseEmailTest,
  isValidRecoveryContext,
  RECOVERY_CONTEXT_MAX_AGE_MS,
} from "./auth-safety.ts";

test("only the owner can use email test controls", () => {
  assert.equal(canUseEmailTest("yafemedo@gmail.com"), true);
  assert.equal(canUseEmailTest("YAFEMEDO@GMAIL.COM"), true);
  assert.equal(canUseEmailTest("someone@example.com"), false);
  assert.equal(canUseEmailTest(undefined), false);
});

test("recovery context must match the current user and remain fresh", () => {
  const now = 1_000_000;
  const context = { userId: "user-a", createdAt: now - 1_000 };
  assert.equal(isValidRecoveryContext(context, "user-a", now), true);
  assert.equal(isValidRecoveryContext(context, "user-b", now), false);
  assert.equal(
    isValidRecoveryContext(
      { userId: "user-a", createdAt: now - RECOVERY_CONTEXT_MAX_AGE_MS - 1 },
      "user-a",
      now,
    ),
    false,
  );
});

test("email test controls only request delivery emails", () => {
  const source = readFileSync(
    new URL("../components/site/EmailPreviewPanel.tsx", import.meta.url),
    "utf8",
  );
  assert.match(source, /supabase\.auth\.resend\(\{ type: "signup"/);
  assert.match(source, /supabase\.auth\.resetPasswordForEmail\(/);
  assert.doesNotMatch(source, /supabase\.auth\.(verifyOtp|signIn|setSession|updateUser)\(/);
});
