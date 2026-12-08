# ResolveAI Project Status

## Overview

ResolveAI is a Next.js web application for customer support intake, chat, and support operations.
It is an integration and presentation layer around the existing n8n automation workflows; it does
not replace the workflows or Slack approval process.

## Current status

- The existing Next.js application and UI have been continued in place.
- The production build passed after reorganizing the repository layout.
- Secret values are kept only in the ignored local `frontend/.env.local`; this document does not
  record credential values. The live launcher selects live mode for its process.
- Chat submit/poll server adapters are implemented for the documented n8n contract.
- Chat status is stored against each message's ticket ID. Human-review notifications render beneath
  their own customer message and are removed when that ticket has a reply. Chat text remains plain
  React text with preserved line breaks; raw HTML is not injected.
- A server-side Core Intake adapter targets the supplied production workflow endpoint by default.
  `N8N_TICKET_INTAKE_URL` is an optional override; live submissions require `N8N_CORE_API_KEY`.
- A live password-reset test returned an automatic response, confirmed again by polling.
- A live refund/escalation test timed out at the server adapter (local HTTP 502; no n8n HTTP status
  or ticket ID was received). Its delivery outcome is unknown; do not retry until checked in n8n.
- Webform intake was not submitted because an authorized test-recipient email was not provided.
- `START_LIVE_MODE.bat` runs the production build in live mode. Restart after environment changes.

## Completed features

- Customer landing page, live chat UI, ticket form, ticket tracking demo, and searchable demo help.
- Admin overview, ticket listing/detail, human review queue (read-only), SLA, knowledge and audit
  demo screens.
- Mock/live chat provider selection through `DATA_MODE`.
- Server-side authenticated calls to n8n; the browser never receives the API key or calls n8n.
- HttpOnly, SameSite session cookie; existing session is preserved on reload, and explicit new-chat
  action requests a fresh session.
- Chat validation, request timeout, stable client message IDs, retry with the same ID, and polling
  that reconciles submit and poll replies without duplicate assistant messages.
- Polling can restore message history from backend rows for the current owned session and associates
  pending human review, resolved status, and final replies to each message's ticket ID.
- Explicit API errors; live failures do not fall back to mock responses.
- Ticket form supports mock confirmations and live Core Intake submissions. The live server builds
  a restricted payload, derives a stable source ID for retry requests, rate-limits submissions,
  validates the n8n confirmation, and never reports success without a ticket ID, route, and status.
- Ticket retries reuse the same request ID; the checked-in Core Intake workflow looks up
  `source_message_id` and has a duplicate-response path. Optional category is not sent to n8n.
- Landing chat-preview send control opens the actual chat page. Chat polling now continues at a
  seven-second interval only while awaiting human review; session initialization still makes one
  poll to restore existing history.
- Demo indicator follows server mode without exposing secrets.
- Optional admin Basic Auth guard when `ADMIN_PASSWORD` is configured.
- CMD guide, six startup scripts, and a live-config checker that never prints credentials.
- Browser verification covered the landing page, chat automatic and human-review states, polling
  de-duplication, mobile-size layouts, and absence of browser JavaScript errors.

## Existing project structure

- `frontend/app/`: Next.js App Router customer pages, admin pages, and server API routes.
- `frontend/components/`: shared branding, navigation, admin shell, and mode badge.
- `frontend/lib/`: chat and ticket providers, data types, and synthetic demo ticket/analytics data.
- `frontend/scripts/check-live-config.cjs`: validates live config presence without displaying values.
- `frontend/package.json`, `package-lock.json`, `tsconfig.json`: Node/Next/TypeScript configuration.
- `workflows/`: eight sanitized n8n workflow export snapshots.
- `data/`: empty ticket-record schema template; no standalone KB export was available.
- `evaluation/`: reported metrics and limitations; no raw result export was available.
- `docs/`: API, project status, setup, product/design notes, workflow guide, project brief.
- `.env.example`: placeholder configuration template; the ignored `frontend/.env.local` is local only.
- Root `START_*.bat`, `BUILD_AND_START.bat`, `INSTALL_DEPENDENCIES.bat`: Windows launch scripts.

## Technologies

- Next.js 15 App Router, React 19, TypeScript 5, Node.js.
- Recharts, Lucide React, Zod.
- CSS in `frontend/app/globals.css`.
- n8n webhooks and Google Sheets are existing automation components; no database was added.

## Backend architecture

Browser → same-origin Next.js API → configured n8n webhook.

`N8N_CHAT_API_KEY` is read only in server routes/provider code. `resolveai_session` is stored in
an HttpOnly, SameSite=Lax cookie. Submit/poll do not accept a session ID from the browser body.
`DATA_MODE=live` failures return an error; they never quietly switch to demo data.

## API endpoints and contracts

Browser-facing:

- `POST /api/chat/session` — mints a random session cookie if absent; accepts `{ "reset": true }`
  only to explicitly start a new conversation.
- `POST /api/chat/submit` — accepts `{ "message": "...", "message_id": "..." }`. The ID is optional
  but the UI sends one stable ID for safe retries.
- `POST /api/chat/poll` — reads the current session from the HttpOnly cookie.
- `GET /api/mode` — returns `mock`, `live`, or `invalid`; no credentials.
- `POST /api/tickets` — validates ticket fields and a retry-stable `request_id`; returns a clearly
  marked demo result in mock mode or a backend-confirmed result in live mode.

n8n-facing (server only):

- `POST {N8N_BASE_URL}/webhook/support-chat-submit`
- `POST {N8N_BASE_URL}/webhook/support-chat-poll`
- Header: `X-Support-API-Key: {N8N_CHAT_API_KEY}`
- `POST {N8N_TICKET_INTAKE_URL}` (defaults to
  `https://boney-mystified-unworthy.ngrok-free.dev/webhook/customer-support-ticket`)
- Header: `X-Core-API-Key: {N8N_CORE_API_KEY}`

Submit request:

```json
{
  "session_id": "24-128 permitted characters",
  "message_id": "16-128 permitted characters",
  "message": "1-8000 characters"
}
```

Submit response is expected to contain `ticket_id`, `route`, `status`, and optional `reply`.
Polling is expected to contain `messages`, each with `ticket_id`, `status`, `message`, optional
`reply`, and `created_at`; a single-element array wrapper is normalized.

Ticket Intake request (constructed by the server; no category is forwarded):

```json
{
  "source_message_id": "server-generated stable hash",
  "channel": "webform",
  "customer_name": "Customer name",
  "customer_email": "customer@example.com",
  "subject": "Ticket subject",
  "message": "Customer message"
}
```

Success response must include `ticket_id`, `route` (`AUTO_REPLY`, `HUMAN_REVIEW`, or `duplicate`),
and `status`. A `reply` is displayed only when returned. Object and single-element array responses
are accepted.

The supplied web-chat workflow export's polling transformation currently returns no `response_type`.
When present from the actual backend, the app uses it. Without it, a response discovered after this
browser session saw the ticket enter human review is labeled Human; otherwise its source is shown
as “Support reply,” not assumed AI or human. Add `response_type` to the deployed poll workflow if
exact provenance after reload is required.

## Environment variables

Configured in ignored local `frontend/.env.local` (template `.env.example`):

- `DATA_MODE=mock|live`; defaults to mock when unset.
- `N8N_BASE_URL=https://boney-mystified-unworthy.ngrok-free.dev` (template default).
- `N8N_CHAT_API_KEY=` (required for live chat; no value is committed).
- `N8N_CORE_API_KEY=` (required for live ticket intake; separate from the Chat key).
- `N8N_TICKET_INTAKE_URL=https://boney-mystified-unworthy.ngrok-free.dev/webhook/customer-support-ticket` (optional override; defaults to this URL).
- `ADMIN_PASSWORD=` (optional; protects `/admin` through Basic Auth when set).

Do not use `NEXT_PUBLIC_` for any secret. Restart Next.js after changing environment values.

## Data sources

Live chat is confirmed for a password-reset test (`responded` with an automatic reply). A later
billing/refund test timed out and its result is unknown; the chat provider did not fall back to mock data.
Ticket configuration is present, but live webform intake is unverified pending an authorized email
recipient. Chat and ticket calls use separate server-only credentials.

Mock data:

- Admin metrics, ticket rows/detail, review queue, SLA, knowledge articles and audit trail.
- Mock ticket submission confirmation/reference.
- Mock chat responses and in-memory demo messages.

The Demo mode badge identifies mock mode. Demo metrics and tickets are illustrative and must not
be presented as production measurements.

## Known issues and limitations

1. A live chat refund/escalation request timed out; no n8n status or ticket ID was returned, so its
   outcome must be checked before retrying.
2. Live ticket intake has not been submitted because an authorized test-recipient email is required;
   the configured Core key and endpoint have not been verified by a live form response.
3. The poll output in the checked-in workflow export omits `response_type`; source attribution after
   a page reload can only be generic unless the deployed workflow returns that field.
4. There is no ticket ownership verification endpoint, admin analytics/ticket endpoint, knowledge
   API, audit API, or report/export endpoint.
5. Admin Basic Auth is optional and is not a replacement for a production identity provider. Set
   `ADMIN_PASSWORD` before exposing the app beyond a trusted local demo.
6. Mock chat state is in-memory and clears when the server restarts. It is not a persistence layer.
7. Google Sheets, Slack, and n8n remain authoritative for their backend workflows and approvals.

## Remaining work in priority order

1. Check n8n/Google Sheets for the timed-out refund request before retrying; confirm whether it
   created a ticket.
2. With an authorized test-recipient email, verify live webform intake and its confirmation.
3. Re-test live human-review escalation and approved reply after the chat webhook is reachable.
4. Update/publish the poll workflow to include `response_type` if approved-vs-automatic labels
   must remain exact after reload.
5. Implement verified ticket ownership only after an authorized lookup endpoint/contract is provided.
6. Protect admin routes with the organization's real authentication before any public deployment.
7. Repeat the browser smoke checks after backend contract or polling changes.

## Continuing development

1. Read `README.md`, this file, `docs/API.md`, and `workflows/Customer Support AI - 07 Web Chat API.json` first.
2. Preserve the existing UI and n8n workflows; make narrow integration changes only.
3. Never add keys to source, logs, screenshots, browser bundles, or public environment variables.
4. Keep mock data clearly labeled and never silently use it after a live error.
5. Use `START_DEVELOPMENT.bat` for development. After relevant production-source changes, run
   `BUILD_AND_START.bat`.
6. Confirm the n8n response shape in the workflow export or authorized live response before mapping
   new fields. Do not fabricate success for unavailable endpoints.
7. Leave the existing n8n Slack approval process as the human-approval authority.

## Verification completed

- `npm run build`: passed after the chat association and ticket configuration changes, before the
  repository folder reorganization. Re-run the production build from `frontend/` after packaging.
- Production launch through `START_LIVE_MODE.bat`: ready at `http://localhost:3000`.
- HTTP routes: landing, chat, ticket form/tracking, help, admin overview/tickets/review/SLA/knowledge/
  audit responded successfully.
- Mock chat submit/poll: automatic reply and pending human-review responses verified.
- UI: automatic reply rendered once across submit plus polling; human-review status rendered.
- Browser test using the checked-in poll response shape (status only, no route): pending human review
  was attached to its own customer message; a later human reply replaced the notice under that same
  message. Automatic replies remained associated with their respective tickets.
- Browser test confirmed numbered reply line breaks remain visible and HTML-looking customer/AI
  content is rendered as text, with no injected image or script elements.
- Session: cookie remained unchanged on normal session initialization; poll without cookie rejected
  with HTTP 401.
- Ticket form: mock response uses a clearly marked `DEMO-*` reference; live validation rejects
  missing required fields. No live ticket was sent because an authorized test-recipient email was
  not provided.
- Live chat: a password-reset test returned status `responded` with an automatic reply. A subsequent
  same-session poll returned the ticket once; the UI rendered its customer message and reply without
  duplication.
- Live chat: a billing/refund test returned local HTTP 502
  after the 15-second upstream timeout. The response was `The operation was aborted due to timeout`;
  a subsequent poll also failed (`fetch failed`). No upstream HTTP status or ticket ID was received.
  Delivery is indeterminate; verify in n8n before retrying.
- Browser smoke checks in mock mode: desktop hero, landing preview, and mobile navigation all
  reached `/chat`; chat automatic and human-review states rendered; session history restored without
  duplicates; ticket submission displayed a `DEMO-*` reference; tracking, help filtering, dashboard,
  and mobile-width checks passed.
- The live config checker validates presence and URL shape without displaying credentials.
  `START_LIVE_MODE.bat` explicitly launches the app with live mode.
