import type { Metadata } from "next";
import { MailXIcon } from "lucide-react";
import { getDict } from "@/lib/i18n";
import { notFound } from "next/navigation";
import { isLang, localePath } from "@/lib/i18n/config";
import StatusCard from "@/components/site/StatusCard";
import DropQuery from "./DropQuery";

const HELP_EMAIL = "info@papecami.com";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang;
  if (!isLang(lang)) return {};
  return { title: getDict(lang).unsubscribe.title, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

// The old /admin (Jan–Oct 2026) put /unsubscribe?email=… in its emails. That flow is retired:
// nothing unsubscribes by address any more (anyone could have unsubscribed anyone). The page
// never reads the query; current emails use /abonelik/cik?t= (token).
export default async function OldUnsubscribeLink({ params }: Props) {
  // /api/unsubscribe (retired) lands here as lang "api": a 404, like any unknown path.
  const lang = (await params).lang;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  return (
    <StatusCard icon={<MailXIcon size={26} />} title={t.unsubscribe.title} actions={[{ href: localePath(lang, "/"), label: t.common.home, primary: true }]}>
      <DropQuery />
      <p>{t.unsubscribe.text}</p>
      <p className="mt-2 text-sm text-pm-muted">
        {t.unsubscribe.help}{" "}
        <a href={`mailto:${HELP_EMAIL}`} className="font-semibold text-pm-mint underline-offset-2 hover:underline">
          {HELP_EMAIL}
        </a>
      </p>
    </StatusCard>
  );
}
