"use client";

import { useState, useMemo } from "react";
import { Star, Zap, Shield, CreditCard, ArrowRight, Play } from "lucide-react";
import Link from "next/link";
import { kernels } from "@/lib/kernels";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { id: "all", label: "All Kernels" },
  { id: "database", label: "Database" },
  { id: "schema", label: "Schema" },
  { id: "types", label: "Types" },
  { id: "api", label: "API" },
] as const;

export default function StorePage() {
  const [activeCategory, setActiveCategory] = useState("all");

  const filteredKernels = useMemo(() => {
    if (activeCategory === "all") return kernels;
    return kernels.filter((k) => k.category === activeCategory);
  }, [activeCategory]);

  const freeKernels = filteredKernels.filter((k) => k.free);
  const paidKernels = filteredKernels.filter((k) => !k.free);

  return (
    <div className="flex-1">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute top-20 -right-20 w-[300px] h-[300px] rounded-full bg-accent/5 blur-3xl" />
        </div>

        <div className="relative max-w-5xl mx-auto px-6 py-20 md:py-28 text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-balance">
            Tiny Kernels,{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Instant Code
            </span>
          </h1>
          <p className="mt-5 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
            Visual compiler pipelines that generate real code. Paste your
            schema, hit compile, download production-ready types.
          </p>

          <div className="mt-8 flex items-center justify-center gap-4">
            <Button size="lg" asChild>
              <Link href="/editor">
                <Play className="w-4 h-4" />
                Open Compiler
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/#pricing">View Pricing</Link>
            </Button>
          </div>

          {/* Trust line */}
          <div className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-warning text-warning" />
              ))}
            </div>
            <span>12 kernels · 9 output formats · 100% client-side</span>
          </div>
        </div>
      </section>

      {/* Category Filter */}
      <section className="max-w-5xl mx-auto px-6 pt-10">
        <div className="flex items-center gap-2 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-150",
                activeCategory === cat.id
                  ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                  : "border border-border text-muted-foreground hover:text-foreground hover:border-border/80",
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* Free Kernels */}
      {freeKernels.length > 0 && (
        <section className="max-w-5xl mx-auto px-6 py-10">
          <div className="flex items-center gap-3 mb-6">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
              Free Kernels
            </h2>
            <Badge variant="default" className="text-xs">
              No card required
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {freeKernels.map((kernel) => (
              <KernelCard key={kernel.id} kernel={kernel} />
            ))}
          </div>
        </section>
      )}

      {/* Paid Kernels */}
      {paidKernels.length > 0 && (
        <section className="max-w-5xl mx-auto px-6 py-10">
          <div className="flex items-center gap-3 mb-6">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
              Premium Kernels
            </h2>
            <Badge variant="primary" className="text-xs">
              One-time purchase
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paidKernels.map((kernel) => (
              <KernelCard key={kernel.id} kernel={kernel} />
            ))}
          </div>
        </section>
      )}

      {/* Why Valoric */}
      <section className="border-t border-border">
        <div className="max-w-5xl mx-auto px-6 py-16 md:py-20">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
              Why Valoric?
            </h2>
            <p className="mt-2 text-muted-foreground">
              Built for developers who ship.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <BenefitCard
              icon={<Zap className="w-5 h-5" />}
              title="Instant Compilation"
              description="No server round-trip. Your schema compiles in the browser. Private and fast."
            />
            <BenefitCard
              icon={<Shield className="w-5 h-5" />}
              title="9 Output Languages"
              description="TypeScript, Rust, Go, Python, Zod, SQL, React hooks, API clients, and more."
            />
            <BenefitCard
              icon={<CreditCard className="w-5 h-5" />}
              title="One-Time Purchase"
              description="No subscriptions. Buy a kernel once, use it forever. Lifetime updates included."
            />
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-border">
        <div className="max-w-5xl mx-auto px-6 py-16 md:py-20 text-center">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-balance">
            Stop writing boilerplate by hand.
          </h2>
          <p className="mt-3 text-muted-foreground max-w-lg mx-auto">
            Pick a kernel, paste your schema, compile. Join developers who
            generate their type layers in seconds.
          </p>
          <div className="mt-8">
            <Button size="lg" asChild>
              <Link href="/editor">
                Open the Compiler
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

// ─── Kernel Card ──────────────────────────────────────────────────────────────

function KernelCard({ kernel }: { kernel: (typeof kernels)[number] }) {
  return (
    <Card
      className={cn(
        "group relative flex flex-col transition-all duration-300 hover:border-primary/50",
        !kernel.free && "border-primary/20",
      )}
    >
      <CardContent className="flex flex-1 flex-col gap-4 p-5">
        {/* Header */}
        <div className="flex items-start justify-between">
          <Badge variant="default" className="capitalize text-[10px]">
            {kernel.category}
          </Badge>
          {kernel.free ? (
            <span className="text-xs font-semibold text-success">Free</span>
          ) : (
            <span className="text-xs font-semibold text-primary">
              ${(kernel.priceCents! / 100).toFixed(0)}
            </span>
          )}
        </div>

        {/* Name + Description */}
        <div>
          <h3 className="text-base font-semibold tracking-tight mb-1.5">
            {kernel.name}
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
            {kernel.description}
          </p>
        </div>

        {/* CTA */}
        <div className="mt-auto pt-2">
          {kernel.free ? (
            <Button variant="outline" size="sm" className="w-full" asChild>
              <Link href="/editor">Try in Editor</Link>
            </Button>
          ) : (
            <Button variant="primary" size="sm" className="w-full" asChild>
              <Link href={`/store/checkout?kernel=${kernel.id}`}>
                Buy for ${(kernel.priceCents! / 100).toFixed(0)}
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function BenefitCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 transition-colors duration-200 hover:border-primary/30">
      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary mb-4">
        {icon}
      </div>
      <h3 className="text-base font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
  );
}
