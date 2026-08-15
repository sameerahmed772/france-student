export const OWNER_EMAIL = "yafemedo@gmail.com";
export const RECOVERY_CONTEXT_KEY = "fsh-password-recovery-context";
export const RECOVERY_CONTEXT_MAX_AGE_MS = 15 * 60 * 1000;

export function canUseEmailTest(email: string | undefined | null) {
  return email?.trim().toLowerCase() === OWNER_EMAIL;
}

export type RecoveryContext = { userId: string; createdAt: number };

export function isValidRecoveryContext(
  context: RecoveryContext | null | undefined,
  userId: string | undefined,
  now = Date.now(),
) {
  return Boolean(
    context &&
    userId &&
    context.userId === userId &&
    Number.isFinite(context.createdAt) &&
    now >= context.createdAt &&
    now - context.createdAt <= RECOVERY_CONTEXT_MAX_AGE_MS,
  );
}
