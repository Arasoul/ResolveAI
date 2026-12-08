import { randomBytes } from "crypto";
import type { ChatMessage } from "./types";

export function createSecureSessionId() {
  return randomBytes(24).toString("base64url").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
}

export function createMessageId() {
  return `msg-${randomBytes(12).toString("base64url")}`;
}

const mockSessionMessages = new Map<string, ChatMessage[]>();
let mockTicketSequence = 500;

function getChatMode() {
  const mode = process.env.DATA_MODE || "mock";
  if (mode !== "mock" && mode !== "live") throw new Error("DATA_MODE must be mock or live.");
  return mode;
}

function getLiveConfig() {
  const baseUrl = process.env.N8N_BASE_URL;
  const apiKey = process.env.N8N_CHAT_API_KEY;
  if (!baseUrl || !apiKey) throw new Error("Live chat configuration is incomplete.");
  const parsedUrl = new URL(baseUrl);
  if (parsedUrl.protocol !== "https:" && parsedUrl.hostname !== "localhost" && parsedUrl.hostname !== "127.0.0.1") {
    throw new Error("N8N_BASE_URL must use HTTPS.");
  }
  return { baseUrl: baseUrl.replace(/\/$/, ""), apiKey };
}

function unwrapResponse(value: unknown): Record<string, unknown> {
  const unwrapped = Array.isArray(value) ? value[0] : value;
  if (!unwrapped || typeof unwrapped !== "object") throw new Error("The support service returned an invalid response.");
  const record = unwrapped as Record<string, unknown>;
  if (record.json && typeof record.json === "object") return record.json as Record<string, unknown>;
  if (record.body && typeof record.body === "object") return record.body as Record<string, unknown>;
  return record;
}

export async function submitChat(sessionId: string, messageId: string, message: string) {
  if (getChatMode() === "live") {
    const { baseUrl, apiKey } = getLiveConfig();
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/webhook/support-chat-submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Support-API-Key": apiKey },
      body: JSON.stringify({ session_id: sessionId, message_id: messageId, message }),
      signal: AbortSignal.timeout(15000),
      cache: "no-store"
    });
    if (!response.ok) {
      throw new Error(`n8n endpoint /webhook/support-chat-submit returned HTTP ${response.status}.`);
    }
    const body = unwrapResponse(await response.json());
    if (typeof body.ticket_id !== "string" || typeof body.status !== "string") {
      throw new Error("The support service returned an invalid response.");
    }
    return body;
  }

  const isReset = /password|reset|login|account access/i.test(message);
  const needsHuman = /invoice|charge|refund|billing|legal|complaint/i.test(message);
  const ticketId = `TKT-${mockTicketSequence++}`;
  const now = new Date().toISOString();
  const messageRecord: ChatMessage = {
    id: messageId, ticketId, role: "customer", content: message, createdAt: now
  };
  const existing = mockSessionMessages.get(sessionId) ?? [];
  mockSessionMessages.set(sessionId, [...existing, messageRecord]);
  if (needsHuman) {
    return { ticket_id: ticketId, route: "HUMAN_REVIEW", status: "human_review" };
  }
  const reply = isReset
    ? "Open the sign-in page and choose Forgot password. You will receive a reset link from our secure account service."
    : "I found a relevant support option for you. Could you share a little more detail about the issue?";
  mockSessionMessages.get(sessionId)?.push({
    id: `reply-${messageId}`, ticketId, role: "assistant", content: reply,
    createdAt: now, route: "AUTO_REPLY", origin: "AI"
  });
  return { ticket_id: ticketId, route: "AUTO_REPLY", status: "responded", reply };
}

export async function pollChat(sessionId: string) {
  if (getChatMode() === "live") {
    const { baseUrl, apiKey } = getLiveConfig();
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/webhook/support-chat-poll`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Support-API-Key": apiKey },
      body: JSON.stringify({ session_id: sessionId }),
      signal: AbortSignal.timeout(15000),
      cache: "no-store"
    });
    if (!response.ok) {
      throw new Error(`n8n endpoint /webhook/support-chat-poll returned HTTP ${response.status}.`);
    }
    const body = unwrapResponse(await response.json());
    const messages = body.messages;
    if (!Array.isArray(messages)) throw new Error("The support service returned an invalid response.");
    return messages;
  }
  const messages = mockSessionMessages.get(sessionId) ?? [];
  return messages
    .filter((message) => message.role === "customer")
    .map((customer) => {
      const reply = messages.find((item) => item.role === "assistant" && item.ticketId === customer.ticketId);
      return {
        ticket_id: customer.ticketId,
        status: reply ? "responded" : "human_review",
        message: customer.content,
        reply: reply?.content ?? null,
        response_type: reply?.origin === "Human" ? "human_approved" : reply ? "auto_reply" : null,
        created_at: customer.createdAt
      };
    });
}
