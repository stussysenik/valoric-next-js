import { NextRequest, NextResponse } from "next/server";
import { verifyCheckoutSession } from "@/lib/stripeVerify";

// Server-side only — the Stripe secret never leaves the server.
// The client calls this with the session_id from the URL; Pro is activated
// client-side only after this confirms payment_status === "paid".
export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("session_id");
  const result = await verifyCheckoutSession(sessionId);
  return NextResponse.json(result);
}
