import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { pollChat } from "@/lib/chat-provider";

export async function POST() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("resolveai_session")?.value;
  if (!sessionId || !/^[a-zA-Z0-9_-]{24,128}$/.test(sessionId)) {
    return NextResponse.json({ error: "Start a new conversation first." }, { status: 401 });
  }
  try {
    const messages = await pollChat(sessionId);
    return NextResponse.json({ messages });
  } catch (caught) {
    const error = caught instanceof Error ? caught.message : "Could not refresh this conversation.";
    return NextResponse.json({ error }, { status: 502 });
  }
}
