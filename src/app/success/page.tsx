"use client";

import { useEffect, useState } from "react";
import { setPro } from "@/lib/freeTier";
import Link from "next/link";

type VerificationResult =
  | { ok: true; sessionId: string }
  | { ok: false; reason: "missing" | "not-paid" | "failed" };

type Status = "verifying" | "activated" | "failed";

export default function SuccessPage() {
  const [status, setStatus] = useState<Status>("verifying");
  const [failReason, setFailReason] = useState<string>("");

  useEffect(() => {
    let cancelled = false;

    async function activate() {
      const params = new URLSearchParams(window.location.search);
      const sessionId = params.get("session_id");

      // Verify server-side — the Stripe secret never touches the client.
      let result: VerificationResult = { ok: false, reason: "failed" };
      try {
        const res = await fetch(
          `/api/verify?session_id=${encodeURIComponent(sessionId ?? "")}`,
        );
        if (res.ok) result = await res.json();
      } catch {
        result = { ok: false, reason: "failed" };
      }

      if (cancelled) return;

      if (result.ok) {
        // Server confirmed payment — only now activate Pro.
        setPro();
        setStatus("activated");
      } else {
        setStatus("failed");
        setFailReason(
          result.reason === "not-paid"
            ? "Payment is still processing. You’ll get access once it clears."
            : "We couldn’t verify this session. If you were charged, contact support.",
        );
      }
    }

    activate();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="min-h-screen bg-white flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        {status === "verifying" && (
          <>
            <div className="text-5xl mb-4">⏳</div>
            <h1 className="text-2xl font-bold text-gray-900">
              Activating Pro…
            </h1>
            <p className="mt-2 text-gray-500">
              Verifying your payment with Stripe.
            </p>
          </>
        )}

        {status === "activated" && (
          <>
            <div className="text-5xl mb-4">🎉</div>
            <h1 className="text-2xl font-bold text-gray-900">
              You&apos;re Pro!
            </h1>
            <p className="mt-2 text-gray-500">
              Payment verified. All kernels unlocked. Unlimited builds.
            </p>
            <Link
              href="/"
              className="inline-block mt-6 px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Start Building →
            </Link>
          </>
        )}

        {status === "failed" && (
          <>
            <div className="text-5xl mb-4">⚠️</div>
            <h1 className="text-2xl font-bold text-gray-900">
              Couldn&apos;t verify payment
            </h1>
            <p className="mt-2 text-gray-500">{failReason}</p>
            <Link
              href="/"
              className="inline-block mt-6 px-6 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-black transition-colors"
            >
              Back to Valoric
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
