import Link from "next/link";
import { MailIcon, SmartphoneIcon } from "lucide-react";
import { getDict } from "@/lib/i18n";
import { localePath, type Lang } from "@/lib/i18n/config";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { reveal } from "@/lib/reveal";

type Props = { params: Promise<{ lang: string }> };

// Google Play's public account-deletion page for the Pape Mosque app. Plain
// text, no sign-in or form. What it says is deleted follows the app's
// delete-account Edge Function (youth-toronto supabase/functions/delete-account):
// marriage files and row first, then the auth user, with the profile by cascade.
// From the pape-admin migrations: event_registrations cascade away in full (no
// count is kept); push_devices.user_id is set null, so the device keeps general
// notifications; event view counts are per device, never per account.
// The privacy page (/privacy) and docs/privacy-policy.md must stay in step.

const EMAIL = "info@papecami.com";
const SUBJECT = "Hesap silme / Account deletion";
// Same names in every language: the Play listing's app and developer names.
const APP_NAME = "Pape Mosque";
const DEVELOPER = "Canadian Turkish Islamic Trust";

export async function generateMetadata({ params }: Props) {
  const lang = (await params).lang as Lang;
  const { accountDeletion: t } = getDict(lang);
  return pageMetadata(lang, "/hesap-sil", { title: t.title, description: t.description });
}

function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-14 mb-5 text-2xl font-extrabold tracking-[-0.5px] text-pm-text md:text-[28px]" {...reveal("right")}>
      {children}
    </h2>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-pm-tile px-3 py-1 text-[13px] font-bold text-pm-mint">{children}</span>;
}

export default async function AccountDeletion({ params }: Props) {
  const lang = (await params).lang as Lang;
  const t = getDict(lang).accountDeletion;
  const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(SUBJECT)}`;
  const card = "flex flex-col gap-4 rounded-[24px] border border-pm-line bg-pm-card p-6 md:p-8";

  return (
    <main className="mx-auto max-w-[1248px] px-6 pt-14">
      <div className="flex max-w-3xl flex-col gap-4">
        <span className="text-sm font-bold tracking-[1.5px] text-pm-mint uppercase" {...reveal("right")}>
          {t.eyebrow}
        </span>
        <h1 className="text-[36px] leading-tight font-extrabold tracking-[-1px] text-pm-text md:text-[48px]" {...reveal("right")}>
          {t.heading}
        </h1>
        <p className="text-[17px] leading-[1.7] text-pm-text-2" {...reveal("up")}>
          {t.intro}
        </p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-[16px]" {...reveal("up")}>
          <dt className="text-pm-muted">{t.appLabel}</dt>
          <dd className="font-bold text-pm-text">{APP_NAME}</dd>
          <dt className="text-pm-muted">{t.developerLabel}</dt>
          <dd className="font-bold text-pm-text">{DEVELOPER}</dd>
        </dl>
      </div>

      <H2>{t.howTitle}</H2>
      <div className="grid gap-5 md:grid-cols-2">
        <section className={card} {...reveal("up")}>
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-[14px] bg-pm-tile text-pm-mint">
              <SmartphoneIcon size={22} />
            </span>
            <h3 className="text-xl font-extrabold text-pm-text">{t.inAppTitle}</h3>
            <Badge>{t.inAppBadge}</Badge>
          </div>
          <ol className="flex flex-col gap-3">
            {t.inAppSteps.map((step, i) => (
              <li key={i} className="flex gap-3 text-[17px] leading-[1.6] text-pm-text-2">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-pm-green text-sm font-bold text-white">{i + 1}</span>
                <span className={i === 1 ? "font-bold text-pm-text" : undefined}>{step}</span>
              </li>
            ))}
          </ol>
          <p className="text-[15px] leading-[1.6] text-pm-muted">{t.inAppNote}</p>
        </section>

        <section className={card} {...reveal("up")} style={{ "--reveal-delay": "70ms" } as React.CSSProperties}>
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-[14px] bg-pm-tile text-pm-mint">
              <MailIcon size={22} />
            </span>
            <h3 className="text-xl font-extrabold text-pm-text">{t.emailTitle}</h3>
            <Badge>{t.emailBadge}</Badge>
          </div>
          <p className="text-[17px] leading-[1.6] text-pm-text-2">{t.emailIntro}</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-[16px] border border-pm-line p-4 text-[16px]">
            <dt className="text-pm-muted">{t.emailToLabel}</dt>
            <dd className="font-bold break-all text-pm-text">
              <a href={mailto} className="text-pm-mint transition-colors hover:text-pm-mint-hover">
                {EMAIL}
              </a>
            </dd>
            <dt className="text-pm-muted">{t.emailSubjectLabel}</dt>
            <dd className="font-bold text-pm-text">{SUBJECT}</dd>
          </dl>
          <p className="text-[15px] leading-[1.6] text-pm-muted">{t.emailNote}</p>
          <a
            href={mailto}
            className="inline-flex items-center justify-center self-start rounded-full bg-pm-green px-5 py-3 text-[15px] font-bold text-white transition-colors hover:bg-pm-green-hover"
          >
            {t.emailButton}
          </a>
        </section>
      </div>

      <div className="grid gap-x-10 md:grid-cols-2">
        <div>
          <H2>{t.deletedTitle}</H2>
          <ul className="flex flex-col divide-y divide-pm-line rounded-[24px] border border-pm-line bg-pm-card" {...reveal("up")}>
            {t.deleted.map((item) => (
              <li key={item.title} className="flex flex-col gap-1 px-6 py-4">
                <span className="text-[17px] font-bold text-pm-text">{item.title}</span>
                <span className="text-[15px] leading-[1.6] text-pm-text-2">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <H2>{t.keptTitle}</H2>
          <ul className="flex flex-col divide-y divide-pm-line rounded-[24px] border border-pm-line bg-pm-card" {...reveal("up")}>
            {t.kept.map((item) => (
              <li key={item.title} className="flex flex-col gap-1 px-6 py-4">
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[17px] font-bold text-pm-text">{item.title}</span>
                  <span className="rounded-full border border-pm-gold-line bg-pm-gold-bg px-3 py-0.5 text-[13px] font-bold text-pm-gold">{item.period}</span>
                </span>
                <span className="text-[15px] leading-[1.6] text-pm-text-2">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-12 flex max-w-3xl flex-col gap-3 text-[16px] leading-[1.7] text-pm-text-2" {...reveal("up")}>
        <p>{t.withoutAccount}</p>
        <p>
          <span className="font-bold text-pm-text">{t.contactTitle}:</span>{" "}
          <a href={`mailto:${EMAIL}`} className="text-pm-mint transition-colors hover:text-pm-mint-hover">
            {EMAIL}
          </a>{" "}
          ·{" "}
          <a href="tel:6478342000" className="text-pm-mint transition-colors hover:text-pm-mint-hover">
            647 834 2000
          </a>{" "}
          · 336 Pape Avenue, Toronto, ON M4M 2W7
        </p>
        <p>
          <Link href={localePath(lang, "/privacy")} className="font-semibold text-pm-mint transition-colors hover:text-pm-mint-hover">
            {t.privacyLink} →
          </Link>
        </p>
      </div>
    </main>
  );
}
