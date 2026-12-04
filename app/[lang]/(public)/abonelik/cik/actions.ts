"use server";

import { emailUnsubscribeRpc } from "@/lib/server/unsubscribe";
import { unsubscribe } from "@/lib/unsubscribe/unsubscribe";
import type { PageState } from "@/lib/unsubscribe/view";

/** The page's button. A GET never unsubscribes (mail scanners open links); only this does. */
export async function confirmUnsubscribe(_prev: PageState, form: FormData): Promise<PageState> {
  return unsubscribe(form.get("t"), emailUnsubscribeRpc);
}
