import { emailUnsubscribeRpc } from "@/lib/server/unsubscribe";
import { oneClick, toPage } from "@/lib/unsubscribe/unsubscribe";

// The List-Unsubscribe header of every email sent from the panel points here.
// POST: RFC 8058 one-click from the mail provider (unsubscribes at once, 200, no redirect).
// GET: someone opened the header link; send them to the page, which asks first.
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  return oneClick(req, emailUnsubscribeRpc);
}

export function GET(req: Request) {
  return toPage(req);
}
