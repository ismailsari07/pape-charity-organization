import type { Metadata } from "next";
import Image from "next/image";
import { getDict } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n/config";
import { APP_STORE_URL, GOOGLE_PLAY_URL, STORE_BADGES } from "@/lib/app-links";

type Props = { params: Promise<{ lang: string }> };

// The printed QR code's link (/app). Phones never see this page: the middleware
// sends iPhone/iPad/iPod to the App Store and Android to Google Play. Desktops,
// unknown browsers and iPadOS in desktop mode land here. No reveal attributes,
// no form, no cookie: two plain links.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = getDict((await params).lang as Lang);
  return { title: t.app.title, description: t.app.download, robots: { index: false, follow: false } };
}

export default async function AppLink({ params }: Props) {
  const lang = (await params).lang as Lang;
  const t = getDict(lang);
  const badges = STORE_BADGES[lang];
  return (
    <main className="mx-auto flex max-w-[640px] flex-col items-center gap-6 px-6 pt-20 pb-10 text-center">
      <Image src="/brand/pape-emblem-256.png" alt="" width={96} height={96} priority className="size-24 rounded-[22px] border border-white/15" />
      <h1 className="text-[38px] leading-tight font-extrabold tracking-[-0.8px] text-pm-text">Pape Mosque</h1>
      <p className="text-[17px] leading-[1.6] text-pm-text-2">{t.app.download}</p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <a href={APP_STORE_URL} rel="noopener noreferrer" className="transition-opacity hover:opacity-85">
          {/* eslint-disable-next-line @next/next/no-img-element -- official badge, shown as supplied */}
          <img src={badges.appStore} alt={t.app.appStore} width={162} height={48} className="h-12 w-auto" />
        </a>
        <a href={GOOGLE_PLAY_URL} rel="noopener noreferrer" className="transition-opacity hover:opacity-85">
          {/* eslint-disable-next-line @next/next/no-img-element -- official badge, shown as supplied */}
          <img src={badges.googlePlay} alt={t.app.googlePlay} width={162} height={48} className="h-12 w-auto" />
        </a>
      </div>
    </main>
  );
}
