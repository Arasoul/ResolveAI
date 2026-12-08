# ResolveAI

<p align="center">
  <img src="assets/banner.png" alt="ResolveAI — intelligent support, automated when safe and human when it matters" width="100%">
</p>

## 2. Project description and technology badges

ResolveAI is a customer-support intake and triage application built with Next.js and eight n8n
workflow exports. It classifies requests, retrieves relevant support knowledge, and routes eligible
cases to an automated reply while retaining human review for sensitive or uncertain cases.

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149eca?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![n8n](https://img.shields.io/badge/Automation-n8n-ea4b71?logo=n8n)](https://n8n.io/)
[![Node.js](https://img.shields.io/badge/Node.js-LTS-43853d?logo=nodedotjs)](https://nodejs.org/)

## 3. Project highlights and evaluation results

- Chat, ticket intake, help-center, and support-operations screens.
- Server-side n8n adapters keep Chat and Core API credentials out of browser code.
- Ticket-level reconciliation for automatic replies and pending human review.
- Mock/demo mode is explicitly labeled; live failures do not fall back to mock responses.
- Evaluation results below are reported for a 40-case classification and initial-routing run.

![Reported ResolveAI evaluation results: category 39/40, urgency 35/40, initial routing 40/40, and all evaluated checks 35/40](assets/evaluation.png)

| Evaluation measure | Result | Count |
|---|---:|---:|
| Category accuracy | 97.5% | 39/40 |
| Urgency accuracy | 87.5% | 35/40 |
| Initial routing accuracy | 100% | 40/40 |
| All evaluated checks | 87.5% | 35/40 |
| Required category-accuracy target | 90% | — |
| Category accuracy above target | +7.5 percentage points | — |

These are classification and initial-routing results, not an accuracy claim for the complete
application or end-to-end support outcomes. The raw evaluation cases and run export were not
available for independent reproduction.

## 4. Business problem and proposed solution

Support teams spend time sorting repeat requests while sensitive cases need careful handling.
ResolveAI centralizes web chat, web-form, and email intake; applies classification, knowledge
retrieval, and response validation; and sends eligible replies automatically. Uncertain or sensitive
requests can be routed to a human reviewer instead of being answered automatically.

## 5. System architecture

![ResolveAI architecture showing the frontend, separate chat and web-form paths, Gmail intake, WF01 core processing, RAG, two safety gates, Google Sheets, Slack review, response delivery, and independent operational workflows. Solid lines mark paths previously verified; dashed lines mark exported integrations not recently verified end to end.](assets/architecture.svg)

The solid paths reflect historical verification of chat automatic replies and ticket records in
Google Sheets. Dashed paths are represented in the available workflow exports but were not recently
verified end to end. An exported workflow does not by itself confirm that a deployed workflow is
published, configured, or currently reachable.

## 6. Product screenshots

These screenshots were captured from the running local application in explicitly labeled demo mode.
The responses shown are mock/demo content, not live n8n results.

<p align="center">
  <img src="assets/screenshots/homepage.png" alt="ResolveAI homepage with the demo-mode badge visible" width="49%">
  <img src="assets/screenshots/chat-interface-demo.png" alt="Live chat interface in demo mode" width="49%">
</p>
<p align="center">
  <img src="assets/screenshots/chat-automatic-response.png" alt="Demo-mode chat showing a mock automatic password-reset response" width="49%">
  <img src="assets/screenshots/chat-human-review-demo.png" alt="Demo-mode chat showing a support-team review notification beneath the customer's message" width="49%">
</p>
<p align="center">
  <img src="assets/screenshots/ticket-submission-demo.png" alt="Blank ticket submission form in demo mode" width="70%">
</p>

No n8n editor or Slack escalation/reporting screenshots are included: authenticated views were not
available, and workflow diagrams or mockups are not presented as product screenshots.

## 7. Overview of all eight workflows

The repository contains the eight workflow JSON exports available in the project folder. They are
separate webhook, event, or scheduled workflows—not one sequential eight-step pipeline.

| Workflow | Purpose |
|---|---|
| [WF01 — Ticket Intake Starter](workflows/Customer%20Support%20AI%20-%2001%20Ticket%20Intake%20Starter.json) | Normalizes and masks input, checks duplicates, classifies, retrieves knowledge, validates a proposed response, routes eligible replies or human review, and records ticket state. |
| [WF02 — Error Monitoring](workflows/Customer%20Support%20AI%20-%2002%20Error%20Monitoring.json) | Captures workflow errors and sends operational notifications. |
| [WF03 — SLA Monitoring V2](workflows/Customer%20Support%20AI%20-%2003%20SLA%20Monitoring%20V2.json) | Scheduled SLA checks, warnings, breach records, and notifications. |
| [WF04 — Daily Reports V2](workflows/Customer%20Support%20AI%20-%2004%20Daily%20Reports%20V2.json) | Builds a scheduled summary from ticket and audit data. |
| [WF05 — Human Approval](workflows/Customer%20Support%20AI%20-%2005%20Human%20Approval.json) | Validates Slack interactions, records reviewer decisions, updates tickets, and sends approved replies. |
| [WF06 — Automatic Gmail Intake](workflows/Customer%20Support%20AI%20-%2006%20Automatic%20Gmail%20Intake.json) | Reads and normalizes incoming support email before calling core intake. |
| [WF07 — Web Chat API](workflows/Customer%20Support%20AI%20-%2007%20Web%20Chat%20API.json) | Authenticated chat submit and session-poll endpoints; calls core intake for new messages. |
| [WF08 — Classification Evaluation](workflows/Customer%20Support%20AI%20-%2008%20Classification%20Evaluation.json) | Runs labeled cases through classification, compares outcomes, and saves evaluation results. |

These are sanitized exports from the working project, not a claim that they match the latest
deployed n8n revisions. Reconnect credentials and configure destinations after import.

## 8. Technology stack

- **Frontend and server:** Next.js 15 App Router, React 19, TypeScript 5, Node.js.
- **Workflow automation:** n8n webhooks and independent scheduled/event workflows.
- **AI and retrieval:** Groq classification and grounded reply generation; Gemini embeddings;
  in-memory vector-store nodes in the exported core workflow.
- **Data and messaging integrations:** Google Sheets, Gmail, Slack.
- **UI and validation:** CSS, Lucide React, Recharts, React Hook Form, and Zod.

## 9. Installation and configuration

Requirements: Windows with Node.js LTS and npm. From the repository root in Command Prompt:

```bat
INSTALL_DEPENDENCIES.bat
```

The installer installs the frontend dependencies and prepares `frontend\.env.local` from the
root `.env.example` if the local file does not exist. Set live credentials in that ignored local
file only:

| Variable | Purpose |
|---|---|
| `DATA_MODE` | `mock` or `live`; unset defaults to mock. |
| `N8N_BASE_URL` | HTTPS base URL for chat webhooks. |
| `N8N_CHAT_API_KEY` | Server-only credential for chat submit and polling. |
| `N8N_CORE_API_KEY` | Separate server-only credential for ticket intake. |
| `N8N_TICKET_INTAKE_URL` | Required HTTPS webhook URL for live ticket intake; the example file uses a reserved placeholder host. |
| `ADMIN_PASSWORD` | Optional local/admin Basic Auth password. |

Never put credentials in a `NEXT_PUBLIC_` variable, source file, screenshot, or commit. Restart the
application after changing environment variables. See [docs/RUN_RESOLVEAI.txt](docs/RUN_RESOLVEAI.txt)
for exact CMD startup, live/demo, and troubleshooting instructions.

## 10. Quick start

From the repository root in Command Prompt:

```bat
START_DEMO_MODE.bat
```

Then open [http://localhost:3000](http://localhost:3000). Other root launchers are:

```bat
START_DEVELOPMENT.bat
BUILD_AND_START.bat
START_LIVE_MODE.bat
```

`START_LIVE_MODE.bat` selects live mode and requires valid local n8n configuration. The demo launcher
does not require n8n. For a fresh checkout, run `INSTALL_DEPENDENCIES.bat` once first.

## 11. API documentation

The browser calls same-origin Next.js routes; the server adds the appropriate n8n authentication
header:

- `POST /api/chat/session` — creates or preserves the HttpOnly session cookie.
- `POST /api/chat/submit` — accepts a message and stable retry `message_id`.
- `POST /api/chat/poll` — polls the current server-owned session.
- `GET /api/mode` — returns the configured mode without returning credentials.
- `POST /api/tickets` — validates a ticket and returns a demo result or confirmed live result.

The server calls `POST /webhook/support-chat-submit` and
`POST /webhook/support-chat-poll` using `X-Support-API-Key`. Web-form intake uses
`POST /webhook/customer-support-ticket` using the separate `X-Core-API-Key`. Live errors are
surfaced; the application does not silently substitute mock success.

See [docs/API.md](docs/API.md) for request/response shapes, validation, retry behavior, timeouts, and
integration limitations.

## 12. Evaluation methodology

Workflow 08 loads 40 labeled cases, classifies each case, compares category, urgency, and initial
route with the expected labels, and records results in a configured Google Sheet. Reported outcomes
are shown above. The available repository does not include a sanitized raw case set or run-results
export, so the percentages cannot be reproduced from this checkout. They measure classification
and initial routing only, not response quality, safety across all use, or full application accuracy.

See [evaluation/README.md](evaluation/README.md) for the available evaluation evidence and
limitations.

## 13. Current limitations and roadmap

- Historical chat testing confirmed an automatic password-reset reply. A later refund/escalation
  request timed out before an upstream status or ticket ID was received; check n8n before retrying.
- Live web-form submission has not been verified with an authorized test recipient.
- Gmail intake, Slack approval, and scheduled reporting/SLA flows were not recently tested end to end.
- The polling export does not return `response_type` on every row; after reload, reply provenance may
  be generic.
- Admin dashboards, ticket tracking, help articles, and audit views use demo data where no authorized
  backend API was provided.
- No standalone knowledge-base export, sanitized evaluation dataset, or raw evaluation results
  file was available.

Priority follow-up: verify the timed-out request in n8n; test live ticket intake with an authorized
recipient; verify Gmail and Slack paths; and provide authorized API contracts before connecting
demo-backed admin screens.

## 14. Project documentation

- [Project status and continuation guide](docs/PROJECT_STATUS.md)
- [API integration contracts](docs/API.md)
- [Windows CMD startup guide](docs/RUN_RESOLVEAI.txt)
- [Workflow import and configuration notes](docs/WORKFLOWS.md)
- [Evaluation notes](evaluation/README.md)
- [Sanitized data template](data/README.md)
- [Project documentation index](docs/README.md)

Workflow imports require reconnecting credentials and configuring spreadsheet/document IDs and
authorized destinations. The human-review address in WF05 is a placeholder. See
[docs/WORKFLOWS.md](docs/WORKFLOWS.md) before activating imported workflows.
