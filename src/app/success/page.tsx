"use client";

import { useEffect, useState } from "react";
import { setPro } from "@/lib/freeTier";
import Link from "next/link";

export default function SuccessPage() {
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    setPro();
    const t = setTimeout(() => setActivated(true), 0);
    return () => clearTimeout(t);
  }, []);

  return (
    <main className="min-h-screen bg-white flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <div className="text-5xl mb-4">🎉</div>
        <h1 className="text-2xl font-bold text-gray-900">You&apos;re Pro!</h1>
        <p className="mt-2 text-gray-500">
          {activated
            ? "All kernels unlocked. Unlimited builds. Happy coding."
            : "Activating your Pro account…"}
        </p>
        <Link
          href="/"
          className="inline-block mt-6 px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Start Building →
        </Link>
      </div>
    </main>
  );
}
