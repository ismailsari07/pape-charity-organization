import { NextRequest, NextResponse } from "next/server";
import { unsubscribeByEmail } from "@/lib/server/subscribers";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const email = searchParams.get("email");

    if (!email) {
      return NextResponse.json({ error: "Email parameter is required" }, { status: 400 });
    }

    // Unsubscribe the email
    const success = await unsubscribeByEmail(email);

    if (!success) {
      return NextResponse.json({ error: "Failed to unsubscribe" }, { status: 500 });
    }

    // Redirect to confirmation page
    return NextResponse.redirect(new URL(`/unsubscribe/success?email=${encodeURIComponent(email)}`, request.url));
  } catch (error) {
    console.error("Unsubscribe error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

// POST was removed (2026-12-03): it unsubscribed any address it was given, with no token.
// Emails sent from the panel use /abonelik/cik and POST /api/abonelik/cik (token-based).
