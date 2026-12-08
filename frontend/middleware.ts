import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || !request.nextUrl.pathname.startsWith("/admin")) {
    return NextResponse.next();
  }
  const authorization = request.headers.get("authorization");
  if (authorization?.startsWith("Basic ")) {
    const decoded = Buffer.from(authorization.slice(6), "base64").toString();
    if (decoded === `admin:${password}`) return NextResponse.next();
  }
  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="ResolveAI Administration"' }
  });
}

export const config = {
  matcher: "/admin/:path*"
};
