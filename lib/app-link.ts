// The /app link printed as a QR code: phones go straight to their store, every
// other visitor (desktop, unknown, iPadOS asking for the desktop site) gets the
// /app page with both badges. Pure, so the middleware and the tests share it.
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "./app-links.ts";

export type AppLinkDecision = { kind: "redirect"; to: string } | { kind: "page" };

/** The /app paths in every language; /tr/app already redirects to /app. */
export function isAppPath(pathname: string): boolean {
  return pathname === "/app" || pathname === "/en/app" || pathname === "/fr/app";
}

const SRC = /^[A-Za-z0-9_-]{1,32}$/;

/** ?src=poster → "poster"; anything outside the rule is dropped. */
export function validSrc(src: string | null | undefined): string | null {
  return typeof src === "string" && SRC.test(src) ? src : null;
}

/** Play passes `referrer` to the install referrer API, so Play Console can count the poster. */
export function googlePlayUrl(src: string | null | undefined): string {
  const s = validSrc(src);
  return s ? `${GOOGLE_PLAY_URL}&referrer=${encodeURIComponent(`utm_source=${s}`)}` : GOOGLE_PLAY_URL;
}

export function appLinkDecision(userAgent: string | null | undefined, src: string | null | undefined): AppLinkDecision {
  const ua = userAgent ?? "";
  // iPadOS 13+ in its default desktop mode says "Macintosh": it gets the page.
  if (/\b(iPhone|iPad|iPod)\b/.test(ua)) return { kind: "redirect", to: APP_STORE_URL };
  if (/\bAndroid\b/i.test(ua)) return { kind: "redirect", to: googlePlayUrl(src) };
  return { kind: "page" };
}
