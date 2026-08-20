# Internal Support Inbox Overhaul

Implement a premium internal support inbox for triaging, tagging, and tracking user inquiries (contact requests and guidance cases).

## User Experience
- **Unified Inbox:** A single view to manage all incoming student inquiries.
- **Triage System:** Ability to update status (New, In Progress, Answered, Closed).
- **Tagging & Notes:** Internal-only notes and tags to organize complex cases.
- **Search & Filter:** Quickly find messages by sender, topic, or status.
- **Responsive Layout:** Professional dashboard interface integrated into the existing admin center.

## Technical Details
- **Database Schema:**
  - Enhance `contact_requests` table to support internal tagging and rich triage.
  - Create a migration to add `tags` (text[]) and `priority` (text) to `contact_requests`.
- **Server Functions:**
  - `listSupportInbox`: High-performance query for triaged messages.
  - `updateSupportInbox`: Handle status updates, internal notes, and tagging.
- **Frontend Components:**
  - `SupportInbox`: A new admin component that replaces/enhances the basic requests view.
  - Integration into `src/routes/_authenticated/admin.tsx` under the "Support inbox" tab.
- **Security:**
  - Restricted to users with the `admin` role via `requireAdmin` server-side check.
  - RLS policies to prevent non-admin access to internal notes.

## Implementation Steps
1. **Migration:** Add `tags` and `priority` columns to `contact_requests`.
2. **Server Logic:** Update `src/lib/admin-requests.functions.ts` to support the new triaging features.
3. **UI Development:** Create `src/components/admin/SupportInbox.tsx` with a professional dual-pane (list/detail) layout.
4. **Integration:** Mount the new component in the Admin Dashboard.
