import assert from "node:assert/strict";
import { test } from "node:test";
import { appLinkDecision, googlePlayUrl, isAppPath, validSrc } from "./app-link.ts";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "./app-links.ts";

const UA = {
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  ipad: "Mozilla/5.0 (iPad; CPU OS 16_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1",
  ipod: "Mozilla/5.0 (iPod touch; CPU iPhone OS 15_8 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Mobile/15E148 Safari/604.1",
  android: "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  desktop: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  ipadosAsMac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
};
const PLAY_POSTER = `${GOOGLE_PLAY_URL}&referrer=utm_source%3Dposter`;

test("iPhone, iPad and iPod go to the App Store, src or not", () => {
  for (const ua of [UA.iphone, UA.ipad, UA.ipod]) {
    assert.deepEqual(appLinkDecision(ua, null), { kind: "redirect", to: APP_STORE_URL });
    assert.deepEqual(appLinkDecision(ua, "poster"), { kind: "redirect", to: APP_STORE_URL });
  }
});

test("Android goes to Google Play, with a valid src as the install referrer", () => {
  assert.deepEqual(appLinkDecision(UA.android, null), { kind: "redirect", to: GOOGLE_PLAY_URL });
  assert.deepEqual(appLinkDecision(UA.android, "poster"), { kind: "redirect", to: PLAY_POSTER });
  assert.deepEqual(appLinkDecision(UA.android, "bad value"), { kind: "redirect", to: GOOGLE_PLAY_URL });
});

test("desktop, iPadOS-as-Mac and unknown get the page", () => {
  for (const ua of [UA.desktop, UA.ipadosAsMac, "", null, undefined, "curl/8.5.0"]) {
    assert.deepEqual(appLinkDecision(ua, "poster"), { kind: "page" });
  }
});

test("src: letters, digits, _ and -, 1 to 32 characters", () => {
  for (const ok of ["poster", "a", "A-b_9", "x".repeat(32)]) assert.equal(validSrc(ok), ok);
  for (const bad of ["x".repeat(33), "bad value", "a&b", "a=b", "çami", "afiş", "", null, undefined]) {
    assert.equal(validSrc(bad), null, String(bad));
  }
  assert.equal(googlePlayUrl("poster"), PLAY_POSTER);
  assert.equal(googlePlayUrl("a&referrer=x"), GOOGLE_PLAY_URL);
});

test("the /app paths in every language, nothing else", () => {
  for (const p of ["/app", "/en/app", "/fr/app"]) assert.ok(isAppPath(p), p);
  for (const p of ["/", "/apps", "/app/x", "/tr/app", "/de/app", "/en"]) assert.ok(!isAppPath(p), p);
});
