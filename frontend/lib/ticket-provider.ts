import { createHash } from "crypto";

type TicketInput = {
  requestId: string;
  name: string;
  email: string;
  subject: string;
  message: string;
};

type TicketResult = {
  demo: boolean;
  ticket_id: string;
  route: "AUTO_REPLY" | "HUMAN_REVIEW" | "duplicate";
  status: string;
  duplicate?: boolean;
  reply?: string;
};

function unwrapResponse(value: unknown): Record<string, unknown> {
  let result = value;
  if (Array.isArray(result)) {
    if (result.length !== 1) throw new Error("The intake service returned an invalid response.");
    result = result[0];
  }
  if (!result || typeof result !== "object") throw new Error("The intake service returned an invalid response.");
  const record = result as Record<string, unknown>;
  if (record.json && typeof record.json === "object") return record.json as Record<string, unknown>;
  if (record.body && typeof record.body === "object") return record.body as Record<string, unknown>;
  return record;
}

function getTicketUrl() {
  const value = process.env.N8N_TICKET_INTAKE_URL ||
    "https://boney-mystified-unworthy.ngrok-free.dev/webhook/customer-support-ticket";
  const url = new URL(value);
  if (url.protocol !== "https:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
    throw new Error("N8N_TICKET_INTAKE_URL must use HTTPS.");
  }
  return url.toString();
}

export async function submitTicket(input: TicketInput): Promise<TicketResult> {
  const mode = process.env.DATA_MODE || "mock";
  if (mode !== "mock" && mode !== "live") throw new Error("DATA_MODE must be mock or live.");
  if (mode === "mock") {
    return {
      demo: true,
      ticket_id: `DEMO-${createHash("sha256").update(input.requestId).digest("hex").slice(0, 8).toUpperCase()}`,
      route: "AUTO_REPLY",
      status: "demo"
    };
  }

  const apiKey = process.env.N8N_CORE_API_KEY;
  if (!apiKey) throw new Error("N8N_CORE_API_KEY is not configured.");

  const response = await fetch(getTicketUrl(), {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Core-API-Key": apiKey },
    body: JSON.stringify({
      source_message_id: `webform-${createHash("sha256").update(input.requestId).digest("hex")}`,
      channel: "webform",
      customer_name: input.name,
      customer_email: input.email,
      subject: input.subject,
      message: input.message
    }),
    signal: AbortSignal.timeout(20000),
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`n8n endpoint /webhook/customer-support-ticket returned HTTP ${response.status}.`);
  }

  let raw: unknown;
  try {
    raw = await response.json();
  } catch {
    throw new Error("The ticket service returned an invalid response.");
  }
  const body = unwrapResponse(raw);
  const ticketId = body.ticket_id;
  const route = body.route;
  const status = body.status;
  if (
    typeof ticketId !== "string" ||
    !ticketId.trim() ||
    (route !== "AUTO_REPLY" && route !== "HUMAN_REVIEW" && route !== "duplicate") ||
    typeof status !== "string" ||
    !status.trim()
  ) {
    throw new Error("The ticket service did not confirm a valid ticket.");
  }
  return {
    demo: false,
    ticket_id: ticketId,
    route,
    status,
    duplicate: body.duplicate === true,
    ...(typeof body.reply === "string" ? { reply: body.reply } : {})
  };
}
