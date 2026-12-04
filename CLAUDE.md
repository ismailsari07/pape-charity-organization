# papemosque.ca — notes for code sessions

Public website of Pape Camii (Next.js 15 App Router on Vercel, project `pape-mosque`).
The **pape-admin** repo owns the database: schema, migrations, RPCs. Its `CLAUDE.md` is the
system briefing; read the parts that touch your task. **Never change the database from
here**; if a task needs a DB change, stop and ask.

## Ground rules

- Data: anon key, server-side (`lib/server/public-client.ts`), ISR ~60 s. The service-role
  client (`lib/supabase/admin.ts`) is only for Stripe and the legacy `GET /api/unsubscribe`.
- Text: every UI string lives in `lib/i18n/{tr,en,fr}.ts` (Turkish at the root, `/en`, `/fr`;
  `middleware.ts` rewrites unprefixed URLs to `/tr/...` and keeps the query).
- Tests: `pnpm test` runs `node --test` on `lib/**/*.test.ts`, plain TypeScript with no Next or
  `@/` imports. Keep logic in `lib/` as pure functions (pass clients in) so it can be tested;
  `app/` files stay thin. Also `pnpm lint` (zero warnings), `npx tsc --noEmit`, `pnpm build`.
- Never log tokens, email addresses or other personal data.

## Must keep working

Prayer refresh cron (`/api/prayer/refresh`, `vercel.json`) and watchdog (`/api/prayer/health`,
called by pg_net), `/api/prayer/today`, Stripe (`/donation`, `/api/checkout`,
`/api/stripe-webhook`), `/privacy`, the unsubscribe flow below, and `/email/logo.png`
(fetched by inboxes for every email sent from the panel).

## Email unsubscribe (E-posta duyuruları, since 2026-12-03)

Emails are sent from the panel (pape-admin Edge Function `send-emails`). Each carries a
personal 48-hex token:

- footer link `https://papemosque.ca/abonelik/cik?t=<token>` → page
  `app/[lang]/(public)/abonelik/cik` (TR/EN/FR). **Opening it never unsubscribes** (mail
  scanners prefetch links); the button does, through a server action. States: confirm, done
  (masked address; "already" reads the same), invalid, rate limited, error. noindex,
  no-referrer, no-store; the token leaves the address bar after success.
- headers `List-Unsubscribe: <https://papemosque.ca/api/abonelik/cik?t=<token>>` +
  `List-Unsubscribe-Post: List-Unsubscribe=One-Click` → `POST /api/abonelik/cik` (RFC 8058):
  body must be `List-Unsubscribe=One-Click`; 200 / 400 / 429 / 500, never a redirect, no
  auth or CSRF check. `GET` on it → 303 to the page with `t` kept.
- Both call `rpc('email_unsubscribe', {p_token})` with the anon key (idempotent; only bad
  tokens are rate limited, 53400). Logic and tests: `lib/unsubscribe/`.
- The panel's bulk send stays locked (`email_settings.unsubscribe_live`) until this is live
  and tested; a super admin opens it in the panel, never from here.
- Legacy: `POST /api/unsubscribe` was removed (it unsubscribed any address). `GET
  /api/unsubscribe?email=` and `/unsubscribe/success` are still there, pending a decision.
- Vercel Firewall: no custom rules, Bot Protection off, Attack Mode off (checked
  2026-12-03). Only system DDoS mitigation challenges, mostly bursts from one IP. After the
  first campaign slice, check Firewall → Traffic for challenges on `/email/*` and
  `/api/abonelik/*`.
