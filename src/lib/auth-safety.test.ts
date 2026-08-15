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

test("email test controls only request non-destructive delivery tests", () => {
  const source = readFileSync(
    new URL("../components/site/EmailPreviewPanel.tsx", import.meta.url),
    "utf8",
  );
  const endpoint = readFileSync(new URL("./email-test.functions.ts", import.meta.url), "utf8");
  assert.match(source, /sendEmailTest\(\{\s*data:/);
  assert.doesNotMatch(
    source,
    /supabase\.auth\.(resend|resetPasswordForEmail|verifyOtp|signIn|setSession|updateUser)\(/,
  );
  assert.match(endpoint, /OWNER_EMAIL/);
  assert.match(endpoint, /login-help\?test=/);
  assert.match(endpoint, /confirmationUrl/);
  assert.doesNotMatch(endpoint, /data\.email|recipient:.*data\./);
  assert.doesNotMatch(
    endpoint,
    /supabase\.auth\.(resend|resetPasswordForEmail|verifyOtp|signIn|setSession|updateUser)\(/,
  );
});
