import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export function CTASection() {
  return (
    <section className="py-20 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-border/50 bg-gradient-to-br from-primary/10 via-background to-accent/10">
          {/* Background glow effects */}
          <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-primary/20 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-accent/20 blur-[100px]" />

          <div className="relative px-8 py-16 text-center sm:px-16 sm:py-24">
            <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
              Stop writing{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                boilerplate by hand
              </span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground text-balance">
              Generate your type layer in seconds. One-time purchase, lifetime
              updates, no subscriptions.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/editor">
                  Open the Compiler
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="ghost" size="lg" asChild>
                <Link href="/store">Browse Kernels</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
