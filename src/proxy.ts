import { NextResponse, type NextRequest } from "next/server";

const readableApi = /^\/api\/(?:inbox\/messages|reports\/[0-9a-f-]+\/pdf|materials\/resume\/[0-9a-f-]+|local\/file|interview-runtime(?:\/.*)?)\/?$/u;

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path.startsWith("/auth/") || path === "/login" || (path.startsWith("/api/") && !readableApi.test(path))) {
    return new NextResponse(null, { status: 404 });
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    return NextResponse.json({ error: "公开展示仅供浏览，无法提交此操作。" }, { status: 403 });
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/static|_next/image|fonts/|icon.svg).*)"] };
