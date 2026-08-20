// ─── Stripe Session Verification ──────────────────────────────────────────────
// Pro is activated ONLY after we retrieve the Checkout session from Stripe and
// confirm it was paid. A user cannot activate Pro by visiting /success with a
// bogus session_id — the server is the source of truth.

import Stripe from "stripe";

function getStripe(): Stripe {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2026-07-29.dahlia" as Stripe.LatestApiVersion,
  });
}

export type VerificationResult =
  | { ok: true; sessionId: string }
  | { ok: false; reason: "missing" | "not-paid" | "failed" };

/**
 * Verify a Stripe Checkout session server-side.
 * Returns ok:true only when the session exists and payment_status is "paid".
 */
export async function verifyCheckoutSession(
  sessionId: string | null,
): Promise<VerificationResult> {
  if (!sessionId) {
    return { ok: false, reason: "missing" };
  }

  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return { ok: false, reason: "not-paid" };
    }

    return { ok: true, sessionId: session.id };
  } catch {
    // Invalid session_id or Stripe error — treat as failed, do not activate.
    return { ok: false, reason: "failed" };
  }
}
