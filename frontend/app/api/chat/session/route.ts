import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createSecureSessionId } from "@/lib/chat-provider";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const existingSession = cookieStore.get("resolveai_session")?.value;
  let reset = false;
  try {
    const body = await request.json();
    reset = body?.reset === true;
  } catch {
    reset = false;
  }
  if (existingSession && /^[a-zA-Z0-9_-]{24,128}$/.test(existingSession) && !reset) {
    return NextResponse.json({ ok: true });
  }
  const sessionId = createSecureSessionId();
  const response = NextResponse.json({ ok: true });
  response.cookies.set("resolveai_session", sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30
  });
  return response;
}
