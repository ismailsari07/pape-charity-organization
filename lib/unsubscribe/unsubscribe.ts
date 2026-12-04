// Unsubscribing from the email list (E-posta duyuruları, sent from the panel).
// Emails carry a personal token: the page /abonelik/cik?t= and the RFC 8058
// one-click POST /api/abonelik/cik?t= both end in the database function
// email_unsubscribe(p_token), which pape-admin owns
// (supabase/migrations/20261203120000_email_announcements.sql there):
//   {ok: true, already, email (masked)} | {ok: false, reason}, or 53400 rate_limited.
// Pure on purpose (no Next, no Supabase import), so node --test covers it; the
// route, the page and its server action pass the RPC in.
//
// Never log a token or an address: logs only carry the outcome and an error code.

/** 48 lowercase hex characters, as the database generates them. */
const TOKEN_RE = /^[0-9a-f]{48}$/;

export type Outcome =
  | { kind: "done"; email: string; already: boolean }
  | { kind: "invalid" }
  | { kind: "rate_limited" }
  | { kind: "error" };

export type RpcResult = { data: unknown; error: { code?: string } | null };
/** email_unsubscribe(p_token) through any client (the anon key is enough). */
export type Rpc = (token: string) => PromiseLike<RpcResult>;
type Log = (message: string) => void;

const defaultLog: Log = (m) => console.error(m);

/** The token from a query value, or null when it can't be one. */
export function tokenFrom(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const t = value.trim();
  return TOKEN_RE.test(t) ? t : null;
}

/** What the database answered, as one of four outcomes. */
export function parseResult(data: unknown): Outcome {
  if (data && typeof data === "object") {
    const r = data as Record<string, unknown>;
    if (r.ok === true && typeof r.email === "string") return { kind: "done", email: r.email, already: r.already === true };
    if (r.ok === false) return { kind: "invalid" };
  }
  return { kind: "error" };
}

/**
 * Unsubscribes the token's owner. Idempotent: an address already off the list
 * is "done" again. A malformed token never reaches the database.
 */
export async function unsubscribe(value: unknown, rpc: Rpc, log: Log = defaultLog): Promise<Outcome> {
  const token = tokenFrom(value);
  if (!token) return { kind: "invalid" };
  let res: RpcResult;
  try {
    res = await rpc(token);
  } catch {
    log("email_unsubscribe: request failed");
    return { kind: "error" };
  }
  if (res.error) {
    if (res.error.code === "53400") return { kind: "rate_limited" };
    log(`email_unsubscribe: error ${res.error.code ?? "unknown"}`);
    return { kind: "error" };
  }
  const outcome = parseResult(res.data);
  if (outcome.kind === "error") log("email_unsubscribe: unexpected answer");
  return outcome;
}

const PLAIN_HEADERS = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
};

function plain(status: number, body: string, extra: Record<string, string> = {}): Response {
  return new Response(body, { status, headers: { ...PLAIN_HEADERS, ...extra } });
}

/** The List-Unsubscribe field of an urlencoded or multipart body (RFC 8058 allows both). */
async function oneClickField(req: Request): Promise<string | null> {
  try {
    const value = (await req.clone().formData()).get("List-Unsubscribe");
    return typeof value === "string" ? value : null;
  } catch {
    // No or unusual Content-Type: read it as urlencoded text.
    try {
      return new URLSearchParams(await req.text()).get("List-Unsubscribe");
    } catch {
      return null;
    }
  }
}

/**
 * POST /api/abonelik/cik?t= from a mail provider (Gmail, Yahoo, Apple…):
 * no auth, no CSRF check, no redirect. The body must say
 * List-Unsubscribe=One-Click; the token is the secret.
 */
export async function oneClick(req: Request, rpc: Rpc, log: Log = defaultLog): Promise<Response> {
  if ((await oneClickField(req)) !== "One-Click") return plain(400, "Expected List-Unsubscribe=One-Click");
  const outcome = await unsubscribe(new URL(req.url).searchParams.get("t"), rpc, log);
  switch (outcome.kind) {
    case "done":
      return plain(200, "Unsubscribed");
    case "invalid":
      return plain(400, "Invalid or unknown token");
    case "rate_limited":
      return plain(429, "Too many requests", { "Retry-After": "600" });
    case "error":
      return plain(500, "Could not unsubscribe, please try again");
  }
}

/** GET /api/abonelik/cik?t=: someone opened the header link; show the page (it asks first). */
export function toPage(req: Request): Response {
  const from = new URL(req.url);
  const to = new URL("/abonelik/cik", from);
  const t = from.searchParams.get("t");
  if (t !== null) to.searchParams.set("t", t);
  return new Response(null, { status: 303, headers: { Location: to.toString(), "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" } });
}
