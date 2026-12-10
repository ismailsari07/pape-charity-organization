import { getDict } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n/config";
import { Eyebrow } from "@/components/site/SectionHeading";
import { reveal } from "@/lib/reveal";
import { APP_STORE_URL, GOOGLE_PLAY_URL, STORE_BADGES } from "@/lib/app-links";

/** Store badges come from lib/app-links.ts, not from the panel's links.app_store. */
export default function AppSection({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const badges = STORE_BADGES[lang];
  return (
    <section id="uygulama" className="flex scroll-mt-6 flex-col gap-8 lg:flex-row lg:items-center">
      <div className="flex min-w-0 flex-1 flex-col gap-3.5 lg:basis-[420px]">
        <Eyebrow {...reveal("right")}>{t.app.eyebrow}</Eyebrow>
        <h2 className="text-[38px] leading-tight font-extrabold tracking-[-0.8px] text-pm-text" {...reveal("right", 60)}>{t.app.title}</h2>
        <p className="text-[17px] leading-[1.6] text-pm-text-2" {...reveal("up", 120)}>
          {t.app.intro}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-3" {...reveal("up", 160)}>
          <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className="transition-opacity hover:opacity-85">
            {/* eslint-disable-next-line @next/next/no-img-element -- official badge, shown as supplied */}
            <img src={badges.appStore} alt={t.app.appStore} width={162} height={48} className="h-12 w-auto" />
          </a>
          <a href={GOOGLE_PLAY_URL} target="_blank" rel="noopener noreferrer" className="transition-opacity hover:opacity-85">
            {/* eslint-disable-next-line @next/next/no-img-element -- official badge, shown as supplied */}
            <img src={badges.googlePlay} alt={t.app.googlePlay} width={162} height={48} className="h-12 w-auto" />
          </a>
        </div>
      </div>
      <div className="grid min-w-0 flex-1 grid-cols-2 gap-3 lg:basis-[420px]">
        {t.app.features.map((f, i) => (
          <div key={f.title} className="flex flex-col gap-1.5 rounded-[18px] border border-pm-line bg-pm-card p-5" {...reveal("up", 150 + i * 70)}>
            <h3 className="text-base font-extrabold text-pm-text">{f.title}</h3>
            <p className="text-sm text-pm-text-2">{f.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
