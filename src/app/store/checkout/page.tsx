"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getKernel } from "@/lib/kernels";
import { Card, CardContent } from "@/components/ui/card";

// ─── Stripe Payment Links ─────────────────────────────────────────────────────
// Replace these with your actual Stripe Payment Links.
// Create them at https://dashboard.stripe.com/payment-links
// Each kernel gets its own Payment Link for one-time purchase.
const STRIPE_LINKS: Record<string, string> = {
  "sql-to-zod": "https://buy.stripe.com/test_YOUR_SQL_ZOD_LINK",
  "prisma-to-zod": "https://buy.stripe.com/test_YOUR_PRISMA_ZOD_LINK",
  "graphql-to-ts": "https://buy.stripe.com/test_YOUR_GRAPHQL_TS_LINK",
  "sql-to-rust": "https://buy.stripe.com/test_YOUR_SQL_RUST_LINK",
  "sql-to-go": "https://buy.stripe.com/test_YOUR_SQL_GO_LINK",
  "sql-to-python": "https://buy.stripe.com/test_YOUR_SQL_PYTHON_LINK",
  "openapi-to-client": "https://buy.stripe.com/test_YOUR_OPENAPI_CLIENT_LINK",
  "prisma-to-hooks": "https://buy.stripe.com/test_YOUR_PRISMA_HOOKS_LINK",
  "ts-to-zod": "https://buy.stripe.com/test_YOUR_TS_ZOD_LINK",
};

function CheckoutContent() {
  const params = useSearchParams();
  const kernelId = params.get("kernel");
  const kernel = kernelId ? getKernel(kernelId) : null;

  if (!kernel) {
    return (
      <div className="max-w-lg mx-auto px-6 py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Kernel not found</h1>
        <p className="text-muted-foreground mb-6">
          The kernel you&apos;re looking for doesn&apos;t exist.
        </p>
        <Button asChild>
          <Link href="/store">Back to Store</Link>
        </Button>
      </div>
    );
  }

  const stripeLink = STRIPE_LINKS[kernel.id];
  const price = kernel.priceCents ? (kernel.priceCents / 100).toFixed(0) : "0";

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <Link
        href="/store"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Store
      </Link>

      <div className="grid gap-8 md:grid-cols-[1fr_280px]">
        {/* Main */}
        <div>
          <Badge variant="default" className="capitalize mb-3">
            {kernel.category}
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight mb-3">
            {kernel.name}
          </h1>
          <p className="text-muted-foreground leading-relaxed mb-6">
            {kernel.description}
          </p>

          {/* What you get */}
          <div className="space-y-3 mb-8">
            <h3 className="text-sm font-semibold">What you get:</h3>
            <ul className="space-y-2">
              <li className="flex items-start gap-2.5 text-sm">
                <Check className="w-4 h-4 text-success mt-0.5 shrink-0" />
                <span className="text-muted-foreground">
                  Full access to the{" "}
                  <strong className="text-foreground">{kernel.name}</strong>{" "}
                  kernel in the editor
                </span>
              </li>
              <li className="flex items-start gap-2.5 text-sm">
                <Check className="w-4 h-4 text-success mt-0.5 shrink-0" />
                <span className="text-muted-foreground">
                  Unlimited compilations — no usage limits
                </span>
              </li>
              <li className="flex items-start gap-2.5 text-sm">
                <Check className="w-4 h-4 text-success mt-0.5 shrink-0" />
                <span className="text-muted-foreground">
                  Download generated code in{" "}
                  {kernel.graph.nodes.find((n) => n.kind === "output")
                    ?.operation ?? "multiple"}{" "}
                  format
                </span>
              </li>
              <li className="flex items-start gap-2.5 text-sm">
                <Check className="w-4 h-4 text-success mt-0.5 shrink-0" />
                <span className="text-muted-foreground">
                  Lifetime updates — free improvements forever
                </span>
              </li>
              <li className="flex items-start gap-2.5 text-sm">
                <Check className="w-4 h-4 text-success mt-0.5 shrink-0" />
                <span className="text-muted-foreground">
                  Commercial license — use in unlimited projects
                </span>
              </li>
            </ul>
          </div>

          {/* Input/Output info */}
          <div className="rounded-lg border border-border bg-muted/30 p-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground text-xs uppercase tracking-wider">
                  Input
                </span>
                <p className="font-medium mt-0.5">{kernel.inputHint}</p>
              </div>
              <div>
                <span className="text-muted-foreground text-xs uppercase tracking-wider">
                  Output
                </span>
                <p className="font-medium mt-0.5">
                  {kernel.graph.nodes.find((n) => n.kind === "output")?.config
                    .filename ?? "Generated code"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar: Purchase */}
        <div>
          <Card className="sticky top-24 border-primary/20">
            <CardContent className="p-6">
              <div className="text-center mb-6">
                <div className="text-3xl font-bold tracking-tight">
                  ${price}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  one-time payment
                </p>
              </div>

              {stripeLink &&
              stripeLink.includes("stripe.com") &&
              !stripeLink.includes("YOUR_") ? (
                <a
                  href={stripeLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md px-6 py-3 text-sm font-medium border border-primary bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm shadow-primary/20 transition-all duration-150"
                >
                  <ExternalLink className="w-4 h-4" />
                  Pay with Stripe
                </a>
              ) : (
                <div className="space-y-3">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full"
                    onClick={() => {
                      alert(
                        "To enable payments:\n\n1. Create a Stripe Payment Link at https://dashboard.stripe.com/payment-links\n2. Replace the placeholder in src/app/store/checkout/page.tsx\n3. Or use the test link: " +
                          stripeLink,
                      );
                    }}
                  >
                    Pay ${price}
                  </Button>
                  <p className="text-[10px] text-muted-foreground text-center">
                    Set up your Stripe Payment Link to enable checkout
                  </p>
                </div>
              )}

              <div className="mt-6 pt-6 border-t border-border space-y-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Check className="w-3 h-3 text-success" />
                  Instant access after payment
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Check className="w-3 h-3 text-success" />
                  30-day money-back guarantee
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Check className="w-3 h-3 text-success" />
                  Secure payment via Stripe
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-lg mx-auto px-6 py-20 text-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
