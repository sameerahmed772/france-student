/** Public mailboxes used by the site. Create or forward these aliases at the domain provider. */
export const SUPPORT_EMAIL = "support@francestudentguide.com";
export const MARKETPLACE_EMAIL = "marketplace@francestudentguide.com";
export const HOUSING_EMAIL = "housing@francestudentguide.com";
export const PRIVACY_EMAIL = "privacy@francestudentguide.com";
export const LEGAL_EMAIL = "legal@francestudentguide.com";
export const ADMIN_EMAIL = "admin@francestudentguide.com";

/** Set this to true only after the mailbox/forwarder exists in the email provider. */
export const SUPPORT_INBOX_READY = import.meta.env["VITE_SUPPORT_INBOX_READY"] === "true";

export const PUBLIC_CONTACT_EMAILS = {
  support: SUPPORT_EMAIL,
  marketplace: MARKETPLACE_EMAIL,
  housing: HOUSING_EMAIL,
  privacy: PRIVACY_EMAIL,
  legal: LEGAL_EMAIL,
  admin: ADMIN_EMAIL,
} as const;
