/**
 * Structured email templates for student inquiries.
 * These templates ensure consistency and make it easier for advisors to process requests.
 */

export interface EmailTemplate {
  subject: string;
  body: string;
}

/**
 * Generates a pre-filled mailto link for a specific template.
 */
export function getMailtoLink(email: string, template: EmailTemplate, data: Record<string, string> = {}) {
  let { subject, body } = template;

  // Replace placeholders {{key}} with provided data
  Object.entries(data).forEach(([key, value]) => {
    const placeholder = new RegExp(`{{${key}}}`, "g");
    subject = subject.replace(placeholder, value);
    body = body.replace(placeholder, value);
  });

  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const CONTACT_TEMPLATES = {
  GENERAL_GUIDANCE: {
    subject: "[France Student Hub] Guidance Request: {{topic}}",
    body: `Hello France Student Hub Team,

I am looking for guidance regarding: {{topic}}

My Profile:
- Name: {{name}}
- Nationality: {{nationality}}
- Current Level: {{level}}
- Target City: {{city}}

Message:
{{message}}

---
Sent via France Student Hub Contact Form`,
  },
  DOCUMENT_CHECK: {
    subject: "[France Student Hub] Document Review Request",
    body: `Hello,

I would like to have my documents reviewed for my French application.

My Details:
- Name: {{name}}
- Application Type: {{type}} (e.g., Campus France, Visa)

I have prepared the following documents:
[List documents here...]

Looking forward to your feedback.`,
  },
  AI_HANDOFF: {
    subject: "[France Student Hub] Assistant Handoff: {{topic}}",
    body: `Hello,

The Hub Assistant was helping me with a question about "{{topic}}" but I need more specific guidance.

Original Question:
{{question}}

Additional Context:
{{context}}

Thank you!`,
  },
  ROOM_VIEWING: {
    subject: "[France Student Hub] Room Viewing Request: {{reference}}",
    body: `Hello,

I have submitted a room viewing request on the site and would like to confirm the next steps.

Request Details:
- Room Reference/Link: {{reference}}
- Preferred Date: {{date}}
- Alternative Date: {{alternate}}

Additional Notes:
{{notes}}

Looking forward to hearing from you.`,
  },
} as const;

export const ADMIN_REPLY_TEMPLATES = {
  GENERAL_ACKNOWLEDGMENT: {
    subject: "Re: Inquiry regarding {{topic}} - France Student Hub",
    body: `Hello {{name}},

Thank you for reaching out to France Student Hub regarding {{topic}}.

We have received your message and an advisor will review your request shortly. In the meantime, you might find these resources helpful:
- Visa Guide: https://francestudentguide.com/visa
- Housing Guide: https://francestudentguide.com/housing

Best regards,
France Student Hub Team`,
  },
  DOCUMENT_REQUEST: {
    subject: "Additional documents needed: {{topic}} - France Student Hub",
    body: `Hello {{name}},

To better assist you with your inquiry regarding {{topic}}, could you please provide the following documents?

1. Current CV/Resume
2. Latest academic transcripts
3. Language proficiency certificates (if any)

You can reply directly to this email with the attachments.

Best regards,
France Student Hub Team`,
  },
  MEETING_INVITATION: {
    subject: "Invitation: Consultation for {{topic}} - France Student Hub",
    body: `Hello {{name}},

Your inquiry regarding {{topic}} requires a more detailed discussion. We would like to invite you to a short consultation call.

Please let us know your availability for the coming week, or use this link to book a slot:
[Insert Booking Link]

Best regards,
France Student Hub Team`,
  },
  CASE_CLOSED: {
    subject: "Update: Inquiry resolved - France Student Hub",
    body: `Hello {{name}},

We are following up to ensure your questions regarding {{topic}} have been fully answered. 

We have marked this inquiry as resolved, but if you need further assistance, please don't hesitate to reach out again.

Best regards,
France Student Hub Team`,
  },
} as const;
