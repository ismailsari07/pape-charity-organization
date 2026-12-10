import { NextResponse, type NextRequest } from "next/server";
import { LANG_COOKIE, routeRequest } from "@/lib/i18n/config";
import { appLinkDecision, isAppPath } from "@/lib/app-link";

function fromOwnSite(req: NextRequest): boolean {
  const referer = req.headers.get("referer");
  if (!referer) return false;
  try {
    return new URL(referer).host === req.headers.get("host");
  } catch {
    return false;
  }
}

// The printed QR code's /app: the answer depends on the phone, so it is never cached.
function appLink(req: NextRequest): NextResponse {
  const decision = appLinkDecision(req.headers.get("user-agent"), req.nextUrl.searchParams.get("src"));
  let res: NextResponse;
  if (decision.kind === "redirect") {
    res = NextResponse.redirect(decision.to, 302);
  } else {
    // Same as any other page: /app is rendered from /tr/app, /en/app and /fr/app as they are.
    const url = req.nextUrl.clone();
    if (url.pathname === "/app") url.pathname = "/tr/app";
    res = url.pathname === req.nextUrl.pathname ? NextResponse.next() : NextResponse.rewrite(url);
  }
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("Vary", "User-Agent");
  return res;
}

// Pages stay cacheable: only this middleware reads the cookie, never a page.
export function middleware(req: NextRequest) {
  if (isAppPath(req.nextUrl.pathname)) return appLink(req);
  // A link on our own site (the logo on a Turkish page) means what it says. Client-side
  // navigations are fetches; a click before hydration or in a new tab is a page load from our own URL.
  const mode = req.headers.get("sec-fetch-mode");
  const isPageLoad = mode === null || mode === "navigate";
  const decision = routeRequest(req.nextUrl.pathname, req.cookies.get(LANG_COOKIE)?.value, isPageLoad && !fromOwnSite(req));
  if (decision.kind === "next") return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = decision.to;
  if (decision.kind === "rewrite") return NextResponse.rewrite(url);

  const res = NextResponse.redirect(url, decision.status);
  // Depends on this visitor's cookie.
  if (decision.status === 307) res.headers.set("Cache-Control", "no-store");
  return res;
}

export const config = {
  matcher: ["/((?!api(?:/|$)|_next/|opengraph-image|.*\\..*).*)"],
};
