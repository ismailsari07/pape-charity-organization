import type { Lang } from "@/lib/i18n/config";

// Store links for the home page's app section. They live here, not in the panel:
// the panel's links.app_store belongs to the mobile app's update screen (and the
// account-confirmed page), so this file never reads or writes it.
export const APP_STORE_URL = "https://apps.apple.com/us/app/pape-mosque/id6818934160";
export const GOOGLE_PLAY_URL = "https://play.google.com/store/apps/details?id=ca.papemosque.app";

// Official badges (Apple and Google). Neither came in French, so fr uses English.
export const STORE_BADGES: Record<Lang, { appStore: string; googlePlay: string }> = {
  tr: { appStore: "/badges/app-store-tr.svg", googlePlay: "/badges/google-play-tr.png" },
  en: { appStore: "/badges/app-store-en.svg", googlePlay: "/badges/google-play-en.png" },
  fr: { appStore: "/badges/app-store-en.svg", googlePlay: "/badges/google-play-en.png" },
};
