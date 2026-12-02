import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * The main domain (bgd26.com) is the brand's front door: it shows the hub
 * page (showcase + Shop / Travel buttons) instead of the shop catalogue.
 * The shop itself keeps working at shop.bgd26.com and bgd26.vercel.app.
 * Only the root path is touched; every other path behaves as before.
 */
export function middleware(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").toLowerCase();
  const isMainDomain = host === "bgd26.com" || host === "www.bgd26.com";
  if (isMainDomain && request.nextUrl.pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/hub";
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = { matcher: "/" };
