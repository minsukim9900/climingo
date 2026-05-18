import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PATHS = ["/start"];
const PUBLIC_FILE = /\.[^/]+$/;

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_FILE.test(pathname)) {
    return NextResponse.next();
  }

  const hasRefreshToken = request.cookies.has("REFRESH_TOKEN");
  const isPublicPath = PUBLIC_PATHS.some((p) => pathname.startsWith(p));

  if (isPublicPath && hasRefreshToken) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (!isPublicPath && !hasRefreshToken) {
    return NextResponse.redirect(new URL("/start", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/|favicon.ico|api/).*)"],
};
