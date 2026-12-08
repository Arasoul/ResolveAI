# ResolveAI

ResolveAI is a customer-support triage and response system built around a Next.js customer
experience and eight n8n automation workflows. It helps small support teams classify and route
incoming requests, answer appropriate questions from a knowledge base, and send sensitive or
uncertain cases to a human reviewer.

## Business problem

Support teams spend time sorting repetitive questions while urgent, sensitive, or SLA-sensitive
requests wait. ResolveAI centralizes web-form, email, and chat intake; applies classification and
safety checks; and automates only eligible responses while keeping human approval in the loop.

## Main features

- Customer landing page, secure chat, ticket submission, help center, and ticket tracking UI.
- Server-side n8n adapters for chat submit/poll and ticket intake; API keys never go to browser code.
- Human-review and automatic-response states attached to their corresponding ticket.
- Mock/demo mode for offline demonstrations; live failures do not silently fall back to mock data.
- Admin screens for support operations (demo data unless connected to an authorized API).
- Windows CMD launch, development, build, install, live, and demo scripts.

## Architecture

```text
Customer browser
    │ same-origin requests
    ▼
Next.js frontend and server API (frontend/)
    │ server-side authenticated HTTPS webhooks
    ▼
n8n workflows ── Google Sheets / Gmail / Slack / knowledge retrieval
```

The browser calls the Next.js routes only. The server attaches `X-Support-API-Key` for chat and the
separate `X-Core-API-Key` for ticket intake. Existing n8n workflows remain authoritative for
classification, safety routing, and human approval.

## Eight workflow exports

These are the eight exports present in this project. They are sanitized for source control; n8n
credentials must be reconnected after import. A deployed n8n instance may have newer revisions.

1. [Ticket Intake Starter](workflows/Customer%20Support%20AI%20-%2001%20Ticket%20Intake%20Starter.json) —
   validates and normalizes incoming tickets, checks duplicates, classifies, retrieves support
   knowledge, and chooses an eligible automatic response or human review.
2. [Error Monitoring](workflows/Customer%20Support%20AI%20-%2002%20Error%20Monitoring.json) —
   monitors workflow failures and routes operational alerts.
3. [SLA Monitoring V2](workflows/Customer%20Support%20AI%20-%2003%20SLA%20Monitoring%20V2.json) —
   checks ticket deadlines and raises SLA warnings/escalations.
4. [Daily Reports V2](workflows/Customer%20Support%20AI%20-%2004%20Daily%20Reports%20V2.json) —
   prepares scheduled support reporting.
5. [Human Approval](workflows/Customer%20Support%20AI%20-%2005%20Human%20Approval.json) —
   presents draft replies for staff approval and records the decision.
6. [Automatic Gmail Intake](workflows/Customer%20Support%20AI%20-%2006%20Automatic%20Gmail%20Intake.json) —
   receives and normalizes email-based support requests.
7. [Web Chat API](workflows/Customer%20Support%20AI%20-%2007%20Web%20Chat%20API.json) —
   provides authenticated chat submission and session polling webhooks.
8. [Classification Evaluation](workflows/Customer%20Support%20AI%20-%2008%20Classification%20Evaluation.json) —
   evaluates category, urgency, and initial routing over the evaluation cases.

The reviewer address in workflow 05 is an explicit placeholder. Configure it for an authorized
review destination before activation. Pinned execution samples have been removed from the exports.

## Technology stack

- Next.js 15 App Router, React 19, TypeScript 5, Node.js.
- n8n webhooks for automation; Google Sheets, Gmail, and Slack are used by the workflows.
- Zod request validation, CSS, Lucide React, and Recharts.

## Install and start (Windows CMD)

Install Node.js LTS, clone this repository, then run these commands from its root:

```bat
INSTALL_DEPENDENCIES.bat
START_DEMO_MODE.bat
```

Open [http://localhost:3000](http://localhost:3000). For development use
`START_DEVELOPMENT.bat`; for a production build and launch use `BUILD_AND_START.bat`. For the live
n8n integration, configure `frontend\.env.local` as described below, then run
`START_LIVE_MODE.bat`. Do not commit the local environment file.

## Environment variables

Copy the root `.env.example` to `frontend\.env.local` (the installer does this if absent).
Configure secrets locally only:

| Variable | Purpose |
|---|---|
| `DATA_MODE` | `mock` or `live`; demo launcher selects mock, live launcher selects live. |
| `N8N_BASE_URL` | HTTPS base URL for the chat webhooks. |
| `N8N_CHAT_API_KEY` | Chat submit/poll key; server-side only. |
| `N8N_CORE_API_KEY` | Ticket-intake key; separate from the Chat key and server-side only. |
| `N8N_TICKET_INTAKE_URL` | Optional ticket webhook override; defaults to the published customer-support-ticket route. |
| `ADMIN_PASSWORD` | Optional local/admin Basic Auth password. |

Never use a `NEXT_PUBLIC_` prefix for secrets. The checked-in `.env.example` contains no real key
values.

## Import workflows into n8n

1. In n8n, use **Import from File** for each JSON file in `workflows/`.
2. Reconnect or create the required Google Sheets, Gmail, Slack, and model credentials in n8n.
   Exported credentials are not included.
3. Configure workflow-specific spreadsheet/document IDs, webhook authentication, and the authorized
   human-review destination. In workflow 05 replace the reviewer-email placeholder.
4. Review the workflow configuration, activate the intended workflows, and copy the published
   webhook base URL and keys into `frontend\.env.local`.
5. Keep Chat and Core API keys distinct. Use the demo launcher if the backend is unavailable.

## Evaluation results

Reported evaluation results supplied for this project: **97.5% category accuracy**, **87.5% urgency
accuracy**, and **100% initial routing accuracy**. The evaluation workflow is included. A separate
raw run-results export was not present in the project at packaging time; these figures are reported,
not independently reproduced in this repository. See [evaluation/README.md](evaluation/README.md).

## Data and documentation

- [data/](data/README.md) contains a sanitized, empty ticket-record template. No customer database
  dump or standalone knowledge-base export was present to include.
- [docs/](docs/README.md) contains API contracts, project status, setup instructions, and the
  available project brief image.
- [evaluation/](evaluation/README.md) describes the reported metrics and the available evaluation
  workflow.

## Current status and limitations

- A live password-reset chat test returned an automatic response. A later billing/refund chat
  request timed out before the backend returned an HTTP status or ticket ID; check n8n before retrying.
- The live ticket endpoint and Core key were configured locally, but web-form submission was not
  tested because an authorized email recipient was not provided.
- Some admin dashboards and tracking views use demo data; no authorized backend APIs were provided
  for those screens.
- The checked-in chat polling workflow does not return response provenance on every row; after a
  refresh, an unknown response is labeled generically rather than guessed.
- No standalone knowledge-base export or raw evaluation results file was available.
- Read [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md) and [docs/API.md](docs/API.md) for verified
  integration status, contracts, and remaining work.
