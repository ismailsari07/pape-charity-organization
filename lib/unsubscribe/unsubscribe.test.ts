import assert from "node:assert/strict";
import { test } from "node:test";
import { oneClick, parseResult, toPage, tokenFrom, unsubscribe, type Rpc, type RpcResult } from "./unsubscribe.ts";
import { initialState, viewFor, type PageState } from "./view.ts";
import { getDict } from "../i18n/index.ts";
import { LANGS } from "../i18n/config.ts";

const TOKEN = "0123456789abcdef0123456789abcdef0123456789abcdef";
const OTHER = "f".repeat(48);
const URL_ = "https://papemosque.ca/api/abonelik/cik";
const quiet = () => {};

/** A stand-in for email_unsubscribe: one subscriber, same answers as the SQL function. */
function fakeDb() {
  let status = "active";
  const calls: string[] = [];
  const rpc: Rpc = async (token) => {
    calls.push(token);
    if (token !== TOKEN) return { data: { ok: false, reason: "unknown_token" }, error: null };
    const already = status === "unsubscribed";
    status = "unsubscribed";
    return { data: { ok: true, already, email: "i***@example.com" }, error: null };
  };
  return { rpc, calls, status: () => status };
}

const fixed = (r: RpcResult): Rpc => async () => r;

function post(query: string, body?: BodyInit, type = "application/x-www-form-urlencoded") {
  const headers = body === undefined || body instanceof FormData ? undefined : { "Content-Type": type };
  return new Request(URL_ + query, { method: "POST", body, headers });
}

// ── token ────────────────────────────────────────────────────────────────

test("tokenFrom accepts only 48 lowercase hex", () => {
  assert.equal(tokenFrom(TOKEN), TOKEN);
  assert.equal(tokenFrom(` ${TOKEN}\n`), TOKEN);
  assert.equal(tokenFrom(TOKEN.toUpperCase()), null);
  assert.equal(tokenFrom(TOKEN.slice(1)), null);
  assert.equal(tokenFrom("test"), null); // the panel's test sends and preview
  assert.equal(tokenFrom(""), null);
  assert.equal(tokenFrom(null), null);
  assert.equal(tokenFrom([TOKEN]), null);
});

// ── outcome ──────────────────────────────────────────────────────────────

test("parseResult maps the function's answers", () => {
  assert.deepEqual(parseResult({ ok: true, already: false, email: "a***@b.ca" }), { kind: "done", email: "a***@b.ca", already: false });
  assert.deepEqual(parseResult({ ok: true, already: true, email: "a***@b.ca" }), { kind: "done", email: "a***@b.ca", already: true });
  assert.deepEqual(parseResult({ ok: false, reason: "unknown_token" }), { kind: "invalid" });
  assert.deepEqual(parseResult({ ok: false, reason: "invalid_token" }), { kind: "invalid" });
  assert.deepEqual(parseResult(null), { kind: "error" });
  assert.deepEqual(parseResult({ ok: true }), { kind: "error" });
});

test("a malformed token never reaches the database", async () => {
  const db = fakeDb();
  assert.deepEqual(await unsubscribe("nope", db.rpc, quiet), { kind: "invalid" });
  assert.deepEqual(await unsubscribe(null, db.rpc, quiet), { kind: "invalid" });
  assert.equal(db.calls.length, 0);
});

test("unsubscribe is idempotent", async () => {
  const db = fakeDb();
  assert.deepEqual(await unsubscribe(TOKEN, db.rpc, quiet), { kind: "done", email: "i***@example.com", already: false });
  assert.deepEqual(await unsubscribe(TOKEN, db.rpc, quiet), { kind: "done", email: "i***@example.com", already: true });
  assert.equal(db.status(), "unsubscribed");
  assert.deepEqual(await unsubscribe(OTHER, db.rpc, quiet), { kind: "invalid" });
});

test("53400 is rate limited; other errors and failures are errors, logged without the token", async () => {
  const logs: string[] = [];
  const log = (m: string) => logs.push(m);
  assert.deepEqual(await unsubscribe(TOKEN, fixed({ data: null, error: { code: "53400" } }), log), { kind: "rate_limited" });
  assert.deepEqual(await unsubscribe(TOKEN, fixed({ data: null, error: { code: "PGRST202" } }), log), { kind: "error" });
  assert.deepEqual(await unsubscribe(TOKEN, async () => Promise.reject(new Error(TOKEN)), log), { kind: "error" });
  assert.deepEqual(await unsubscribe(TOKEN, fixed({ data: "?", error: null }), log), { kind: "error" });
  assert.equal(logs.length, 3);
  assert.ok(logs.every((m) => !m.includes(TOKEN) && !m.includes("@")));
});

// ── POST /api/abonelik/cik (RFC 8058 one-click) ──────────────────────────

test("one-click: urlencoded body unsubscribes, 200, no redirect", async () => {
  const db = fakeDb();
  const res = await oneClick(post(`?t=${TOKEN}`, "List-Unsubscribe=One-Click"), db.rpc, quiet);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("location"), null);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.equal(db.status(), "unsubscribed");
  assert.equal((await res.text()).includes("@"), false); // the address is never echoed
});

test("one-click: multipart body and a body without Content-Type work too", async () => {
  const form = new FormData();
  form.set("List-Unsubscribe", "One-Click");
  assert.equal((await oneClick(post(`?t=${TOKEN}`, form), fakeDb().rpc, quiet)).status, 200);
  const bare = new Request(URL_ + `?t=${TOKEN}`, { method: "POST", body: new TextEncoder().encode("List-Unsubscribe=One-Click") });
  assert.equal((await oneClick(bare, fakeDb().rpc, quiet)).status, 200);
});

test("one-click is idempotent", async () => {
  const db = fakeDb();
  for (let i = 0; i < 3; i++) assert.equal((await oneClick(post(`?t=${TOKEN}`, "List-Unsubscribe=One-Click"), db.rpc, quiet)).status, 200);
  assert.equal(db.calls.length, 3);
});

test("one-click: missing or wrong body is 400 and changes nothing", async () => {
  const db = fakeDb();
  assert.equal((await oneClick(post(`?t=${TOKEN}`), db.rpc, quiet)).status, 400);
  assert.equal((await oneClick(post(`?t=${TOKEN}`, "List-Unsubscribe=Yes"), db.rpc, quiet)).status, 400);
  assert.equal((await oneClick(post(`?t=${TOKEN}`, "foo=bar"), db.rpc, quiet)).status, 400);
  assert.equal(db.calls.length, 0);
  assert.equal(db.status(), "active");
});

test("one-click: missing, malformed or unknown token is 400", async () => {
  const db = fakeDb();
  assert.equal((await oneClick(post("", "List-Unsubscribe=One-Click"), db.rpc, quiet)).status, 400);
  assert.equal((await oneClick(post("?t=test", "List-Unsubscribe=One-Click"), db.rpc, quiet)).status, 400);
  assert.equal((await oneClick(post(`?t=${OTHER}`, "List-Unsubscribe=One-Click"), db.rpc, quiet)).status, 400);
  assert.equal(db.status(), "active");
});

test("one-click: rate limited is 429 with Retry-After; a database error is 500", async () => {
  const limited = await oneClick(post(`?t=${TOKEN}`, "List-Unsubscribe=One-Click"), fixed({ data: null, error: { code: "53400" } }), quiet);
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get("retry-after"), "600");
  assert.equal((await oneClick(post(`?t=${TOKEN}`, "List-Unsubscribe=One-Click"), fixed({ data: null, error: { code: "XX000" } }), quiet)).status, 500);
});

// ── GET /api/abonelik/cik ────────────────────────────────────────────────

test("GET sends the visitor to the page with t kept, and unsubscribes nobody", () => {
  const res = toPage(new Request(URL_ + `?t=${TOKEN}`));
  assert.equal(res.status, 303);
  assert.equal(res.headers.get("location"), `https://papemosque.ca/abonelik/cik?t=${TOKEN}`);
  assert.equal(toPage(new Request(URL_)).headers.get("location"), "https://papemosque.ca/abonelik/cik");
});

// ── page states ──────────────────────────────────────────────────────────

const STATES: PageState[] = [
  { kind: "confirm" },
  { kind: "done", email: "i***@example.com", already: false },
  { kind: "done", email: "i***@example.com", already: true },
  { kind: "invalid" },
  { kind: "rate_limited" },
  { kind: "error" },
];

test("the page asks first only when the token can be valid", () => {
  assert.deepEqual(initialState(TOKEN), { kind: "confirm" });
  assert.deepEqual(initialState(null), { kind: "invalid" });
});

test("page states: right title and button in every language", () => {
  for (const lang of LANGS) {
    const s = getDict(lang).optOut;
    const [confirm, done, already, invalid, limited, error] = STATES.map((st) => viewFor(st, s));
    assert.deepEqual([confirm.title, confirm.button, confirm.tone], [s.confirmTitle, s.button, "ask"]);
    assert.equal(done.title, s.doneTitle);
    assert.equal(done.button, null);
    assert.ok(done.lines[0].includes("i***@example.com") && !done.lines[0].includes("{email}"));
    assert.deepEqual(already, done); // already off the list reads as done
    assert.deepEqual([invalid.title, invalid.button], [s.invalidTitle, null]);
    assert.deepEqual([limited.title, limited.button], [s.rateTitle, s.retry]);
    assert.deepEqual([error.title, error.button], [s.errorTitle, s.retry]);
  }
});

test("page strings exist and differ per language", () => {
  const [tr, en, fr] = LANGS.map((l) => getDict(l).optOut);
  assert.equal(tr.confirmTitle, "Pape Camii e-posta listesinden çıkmak istiyor musunuz?");
  for (const key of Object.keys(tr) as (keyof typeof tr)[]) {
    for (const d of [tr, en, fr]) assert.ok(d[key].trim().length > 0, key);
    assert.notEqual(en[key], tr[key], key);
    assert.notEqual(fr[key], tr[key], key);
  }
  for (const d of [tr, en, fr]) assert.ok(d.doneText.includes("{email}"));
});

test("the old /unsubscribe link's page has its text in every language", () => {
  const [tr, en, fr] = LANGS.map((l) => getDict(l).unsubscribe);
  for (const d of [tr, en, fr]) {
    for (const v of Object.values(d)) assert.ok(typeof v === "string" && v.trim().length > 0);
    assert.ok(d.text.includes("Abonelikten çık")); // the label in the current (Turkish) emails
  }
  assert.notEqual(en.title, tr.title);
  assert.notEqual(fr.title, tr.title);
});
