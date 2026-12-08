# API integration

## Browser to Next.js

The browser must never call authenticated n8n endpoints directly.

### Session

`POST /api/chat/session` creates a random session and sets it in an HttpOnly, SameSite=Lax cookie.
Calling it without `{ "reset": true }` preserves a valid existing cookie, allowing the same session
to be polled after a page reload. A browser cannot choose an arbitrary session ID.

### Chat submit

```http
POST /api/chat/submit
Content-Type: application/json

{"message":"How do I reset my password?","message_id":"msg-a-random-stable-id"}
```

The session is read only from the cookie. The message ID remains stable when the UI offers a retry.
Text is trimmed and limited to 1–8000 characters.

### Chat poll

```http
POST /api/chat/poll
```

The session is read only from the cookie. The UI polls while the session is open and deduplicates
responses already received from the submit call.

### Ticket form

`POST /api/tickets` validates the customer name, email, subject, optional category, message, and a
stable client request ID. The server ignores the category for backend classification. Mock mode
returns a clearly marked `DEMO-*` reference. Live mode requires the separate Core API configuration
below; it never falls back to mock data.

```http
POST /api/tickets
Content-Type: application/json

{"request_id":"webform-random-stable-id","name":"Customer name","email":"customer@example.com","subject":"Ticket subject","category":"Billing and Refunds","message":"Customer message"}
```

The client reuses `request_id` for a retry. The server derives a stable `source_message_id` from it
and constructs the exact n8n payload itself; arbitrary client fields and `category` are not forwarded.
The server applies an in-process per-IP rate limit and a 20-second upstream timeout. Success is
returned only when n8n confirms a ticket ID, route, and status. Object and single-element array
responses are accepted.

## Next.js to n8n

Base URL:

```text
https://your-n8n-instance.example
```

Required header, added only by the server:

```http
X-Support-API-Key: <server-only key>
```

Submit:

```http
POST /webhook/support-chat-submit
Content-Type: application/json

{"session_id":"24-128 permitted characters","message_id":"16-128 permitted characters","message":"1-8000 characters"}
```

Expected response:

```json
{"ticket_id":"TKT-473","route":"AUTO_REPLY","status":"responded","reply":"..."}
```

Human review may instead return:

```json
{"ticket_id":"TKT-485","route":"HUMAN_REVIEW","status":"human_review"}
```

Poll:

```http
POST /webhook/support-chat-poll
Content-Type: application/json

{"session_id":"generated server-owned session ID"}
```

Expected result:

```json
{"messages":[{"ticket_id":"TKT-473","status":"responded","message":"...","reply":"...","created_at":"..."}]}
```

The provider accepts the JSON object and single-element array wrapper forms seen in the workflow.
Poll messages with no `reply` remain pending; a later approved response is displayed when returned.
The UI polls once on session initialization to restore history, then continues polling only while a
ticket is awaiting human review. A poll row with `status: "pending"` is shown as human review;
when that ticket later has a reply, the pending notice is replaced by the reply under the same
customer message.
The checked-in workflow poll transformation does not currently return `response_type`. The UI uses
that field if the deployed workflow includes it. If absent, an answer known to have been pending
human review in the current browser session is labeled Human; otherwise it is labeled “Support
reply” rather than inventing its source.

## Configuration and errors

Set `DATA_MODE=mock|live`, `N8N_BASE_URL`, `N8N_CHAT_API_KEY`, `N8N_CORE_API_KEY`, and
`N8N_TICKET_INTAKE_URL` in server environment or ignored `frontend/.env.local`. Chat and Core credentials
are separate and remain server-side. Live chat requires the base URL and Chat API key. Live ticket
intake requires `N8N_CORE_API_KEY` and an explicit `N8N_TICKET_INTAKE_URL`. The example template uses
a reserved placeholder host; configure the authorized endpoint in the ignored local environment file.
URLs must use HTTPS outside localhost. If either live ticket variable is missing, the server names
the missing variable in its configuration error. Chat requests time out after 15 seconds; ticket
requests time out after 20 seconds. Live HTTP failures return errors; they never fall back to mock.
For non-success upstream responses, the server surfaces only the endpoint path and HTTP status;
it does not forward the upstream body, which may contain customer data.

The Core Intake contract comes from the checked-in `Customer Support AI - 01 Ticket Intake Starter.json`.
A live webform submission has not been verified; the workflow may email the address supplied in the
form, so use only an authorized test recipient. A live password-reset chat test returned an automatic
response. A later billing/refund chat request timed out before an upstream HTTP status or ticket ID
was received; check its outcome in n8n before retrying. The UI never reports live success without a
confirmed backend response.
