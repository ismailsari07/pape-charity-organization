import "server-only";
import { publicClient } from "@/lib/server/public-client";
import type { Rpc } from "@/lib/unsubscribe/unsubscribe";

// email_unsubscribe(p_token) is granted to anon (pape-admin owns it), so the
// anon key is enough: this site never needs the service role to unsubscribe.
export const emailUnsubscribeRpc: Rpc = (token) => publicClient().rpc("email_unsubscribe", { p_token: token });
