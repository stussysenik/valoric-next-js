import { ArrowRight, Sparkles, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-20 pb-24 sm:pt-28 sm:py-32 lg:pt-36 lg:py-40">
      {/* Grid + glow background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        {/* Radial glow */}
        <div className="absolute left-1/2 top-0 h-[600px] w-[900px] -translate-x-1/2 -translate-y-1/4 rounded-full bg-primary/20 blur-[140px] opacity-40" />
        <div className="absolute right-0 top-1/3 h-[400px] w-[500px] rounded-full bg-accent/10 blur-[120px] opacity-30" />
        {/* Subtle grid */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #6366f1 1px, transparent 1px), linear-gradient(to bottom, #6366f1 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage:
              "radial-gradient(ellipse 80% 60% at 50% 0%, black 30%, transparent 100%)",
          }}
        />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          {/* Announcement badge */}
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-4 py-1.5 text-sm text-muted-foreground backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>12 kernels · 9 output languages · 100% client-side</span>
            <span className="text-border">·</span>
            <a
              href="#pricing"
              className="text-foreground hover:text-primary transition-colors"
            >
              Free kernels available
            </a>
          </div>

          {/* Headline */}
          <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-7xl lg:leading-[1.08]">
            Visual Compiler Kernels{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              That Generate Code
            </span>
          </h1>

          {/* Subheading */}
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground text-balance leading-relaxed sm:text-xl">
            Paste your SQL DDL, Prisma schema, or JSON Schema. Pick a kernel.
            Hit compile. Download TypeScript, Rust, Go, Python, Zod, React
            hooks, or API clients — in seconds.
          </p>

          {/* CTAs */}
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" asChild>
              <Link href="/editor">
                <Play className="h-4 w-4" />
                Open the Compiler
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/store">
                Browse Kernels
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {/* Social proof */}
          <div className="mt-14 flex flex-col items-center gap-3">
            <div className="flex -space-x-2">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="h-8 w-8 rounded-full border-2 border-background bg-gradient-to-br from-primary/40 to-accent/40"
                  style={{
                    background: `linear-gradient(135deg, hsl(${240 + i * 12} 80% 70% / 0.5), hsl(${270 + i * 8} 80% 70% / 0.5))`,
                  }}
                />
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              Trusted by{" "}
              <span className="text-foreground font-medium">200+</span>{" "}
              developers to generate their type layers
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
