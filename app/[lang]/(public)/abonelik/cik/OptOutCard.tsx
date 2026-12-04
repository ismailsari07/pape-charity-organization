"use client";

import { useActionState, useEffect } from "react";
import { AlertCircleIcon, MailCheckIcon, MailXIcon } from "lucide-react";
import StatusCard from "@/components/site/StatusCard";
import { initialState, viewFor, type OptOutStrings } from "@/lib/unsubscribe/view";
import { confirmUnsubscribe } from "./actions";

const HELP_EMAIL = "info@papecami.com";

export default function OptOutCard({ token, strings, home }: { token: string | null; strings: OptOutStrings; home: { href: string; label: string } }) {
  const [state, action, pending] = useActionState(confirmUnsubscribe, initialState(token));
  const view = viewFor(state, strings);

  // Done: the token has no further use, so it leaves the address bar and the history entry.
  useEffect(() => {
    if (state.kind === "done" && window.location.search) window.history.replaceState(null, "", window.location.pathname);
  }, [state.kind]);

  const icon = view.tone === "done" ? <MailCheckIcon size={26} /> : view.tone === "ask" ? <MailXIcon size={26} /> : <AlertCircleIcon size={26} />;

  return (
    <StatusCard icon={icon} title={view.title} actions={[{ href: home.href, label: home.label, primary: view.button === null }]}>
      <div aria-live="polite" className="flex flex-col gap-2">
        {view.lines.map((line, i) => (
          <p key={i} className={view.tone === "done" && i === 0 ? "font-semibold text-pm-text" : undefined}>
            {line}
          </p>
        ))}
      </div>
      {view.button && token && (
        <form action={action} className="mt-2">
          <input type="hidden" name="t" value={token} />
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center justify-center rounded-full bg-pm-green px-5 py-3 text-[15px] font-bold text-white transition-colors hover:bg-pm-green-hover disabled:opacity-60"
          >
            {pending ? strings.pending : view.button}
          </button>
        </form>
      )}
      <p className="mt-2 text-sm text-pm-muted">
        {strings.help}{" "}
        <a href={`mailto:${HELP_EMAIL}`} className="font-semibold text-pm-mint underline-offset-2 hover:underline">
          {HELP_EMAIL}
        </a>
      </p>
    </StatusCard>
  );
}
