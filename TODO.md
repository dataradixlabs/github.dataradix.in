# TODO Backlog

## High Priority
- [ ] **Cross-Device Discussion Section Sync**:
  - **Location**: `src/app/components/DiscussionSection.tsx`, `src/app/pages/LearnDetailPage.tsx`
  - **Problem**: When a user submits a comment via the on-page form, it only saves to the client's `localStorage`. Opening the question page on another browser/device does not display the comment because the site is statically hosted on GitHub Pages with no backend server to receive and persist unauthenticated client POST requests.
  - **Proposed Fix**:
    1. Deploy a free Cloudflare Worker or serverless API endpoint (`/api/comments`) that securely holds a GitHub Personal Access Token or database key.
    2. When a user posts a comment on the page, the API persists it to GitHub Issues or a free table (Cloudflare D1 / Supabase / KV), allowing all visitors across all devices to see new comments in real-time.
