import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { submitTicket } from "@/lib/ticket-provider";

const ticketSchema = z.object({
  request_id: z.string().regex(/^[a-zA-Z0-9_-]{16,128}$/),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(1).max(200),
  category: z.string().max(80).optional(),
  message: z.string().trim().min(1).max(8000)
});

const rateWindowMs = 60_000;
const maxRequestsPerWindow = 8;
const requestCounts = new Map<string, { startedAt: number; count: number }>();

function isRateLimited(clientId: string) {
  const now = Date.now();
  const current = requestCounts.get(clientId);
  if (current && now - current.startedAt < rateWindowMs) {
    if (current.count >= maxRequestsPerWindow) return true;
    current.count += 1;
  } else {
    requestCounts.set(clientId, { startedAt: now, count: 1 });
  }
  if (requestCounts.size > 10000) {
    for (const [key, value] of requestCounts) {
      if (now - value.startedAt >= rateWindowMs) requestCounts.delete(key);
    }
  }
  return false;
}

export async function POST(request: NextRequest) {
  const clientId = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(clientId)) {
    return NextResponse.json({ error: "Too many submissions. Please wait a minute and try again." }, { status: 429 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = ticketSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "Check the form fields and try again." }, { status: 400 });
  }

  try {
    const result = await submitTicket({
      requestId: parsed.data.request_id,
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message
    });
    return NextResponse.json(result);
  } catch (caught) {
    const message = caught instanceof Error ? caught.message : "Could not submit this request.";
    const status = message.includes("not configured") ? 503 : message.includes("DATA_MODE") ? 500 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
