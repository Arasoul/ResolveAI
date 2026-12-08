import { NextResponse } from "next/server";

export async function GET() {
  const mode = process.env.DATA_MODE || "mock";
  if (mode !== "mock" && mode !== "live") {
    return NextResponse.json({ mode: "invalid" }, { status: 200 });
  }
  return NextResponse.json({ mode });
}
