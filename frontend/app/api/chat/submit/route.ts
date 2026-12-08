import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createMessageId, submitChat } from "@/lib/chat-provider";

const schema = z.object({
  message: z.string().trim().min(1).max(8000),
  message_id: z.string().regex(/^[a-zA-Z0-9_-]{16,128}$/).optional()
});

const submissionWindows = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: NextRequest) {
  const clientKey = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const now = Date.now();
  const window = submissionWindows.get(clientKey);
  if (!window || window.resetAt <= now) {
    submissionWindows.set(clientKey, { count: 1, resetAt: now + 60_000 });
  } else if (window.count >= 30) {
    return NextResponse.json({ error: "Too many messages. Wait a moment and retry." }, { status: 429 });
  } else {
    window.count += 1;
  }
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("resolveai_session")?.value;
  if (!sessionId || !/^[a-zA-Z0-9_-]{24,128}$/.test(sessionId)) {
    return NextResponse.json({ error: "Start a new conversation first." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a message between 1 and 8000 characters." }, { status: 400 });
  }
  const messageId = parsed.data.message_id ?? createMessageId();
  try {
    const result = await submitChat(sessionId, messageId, parsed.data.message);
    return NextResponse.json({ ...result, message_id: messageId });
  } catch (caught) {
    const error = caught instanceof Error ? caught.message : "The support service could not process your message.";
    return NextResponse.json({ error }, { status: 502 });
  }
}
