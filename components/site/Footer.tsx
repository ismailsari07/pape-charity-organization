import Image from "next/image";
import Link from "next/link";
import { getDict } from "@/lib/i18n";
import { localePath, type Lang } from "@/lib/i18n/config";
import type { Features, Links } from "@/lib/content/bundle";

export default function Footer({ features, links, lang }: { features: Features; links: Links; lang: Lang }) {
  const t = getDict(lang);
  const linkClass = "text-pm-text-2 transition-colors hover:text-pm-mint-hover";
  return (
    <footer className="mt-20 border-t border-pm-line">
      <div className="mx-auto flex max-w-[1248px] flex-wrap items-center justify-between gap-4 px-6 py-7 text-sm text-pm-muted">
        <span className="flex items-center gap-2.5">
          <Image src="/brand/pape-emblem-256.png" alt="" width={28} height={28} className="size-7 rounded-[8px] border border-white/15" />
          {t.footer.copyright}
        </span>
        <nav className="flex flex-wrap gap-[18px]">
          {features.announcements && (
            <Link href={localePath(lang, "/community?tab=duyurular")} className={linkClass}>
              {t.footer.announcements}
            </Link>
          )}
          <Link href={localePath(lang, "/donation")} className={linkClass}>
            {t.footer.donate}
          </Link>
          <Link href={localePath(lang, "/privacy")} className={linkClass}>
            {t.footer.privacy}
          </Link>
          <Link href={localePath(lang, "/hesap-sil")} className={linkClass}>
            {t.footer.accountDeletion}
          </Link>
          {/* Only when the panel has a link (Content → Links → Instagram). */}
          {links.instagram && (
            <a href={links.instagram} target="_blank" rel="noopener noreferrer" className={linkClass}>
              {t.footer.instagram}
            </a>
          )}
        </nav>
      </div>
    </footer>
  );
}
