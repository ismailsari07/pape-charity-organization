import type { Metadata } from "next";
import { getDict } from "@/lib/i18n";
import { notFound } from "next/navigation";
import { isLang, localePath } from "@/lib/i18n/config";
import { tokenFrom } from "@/lib/unsubscribe/unsubscribe";
import OptOutCard from "./OptOutCard";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ t?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang;
  if (!isLang(lang)) return {};
  return {
    title: getDict(lang).optOut.metaTitle,
    robots: { index: false, follow: false },
    // The URL carries the subscriber's token: never send it on as a Referer.
    referrer: "no-referrer",
  };
}

// The "Abonelikten çık" link of every email sent from the panel: /abonelik/cik?t=<token>
// (Turkish, no prefix). Opening it changes nothing; the button does (server action).
export default async function OptOutPage(props: Props) {
  const lang = (await props.params).lang;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  const token = tokenFrom((await props.searchParams).t);
  return <OptOutCard token={token} strings={t.optOut} home={{ href: localePath(lang, "/"), label: t.common.home }} />;
}
