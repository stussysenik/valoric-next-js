import { Check } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { kernels } from "@/lib/kernels";
import Link from "next/link";

export function PricingSection() {
  // Show 4 kernels: 2 free, 2 paid — a representative sample
  const featured = [
    kernels.find((k) => k.id === "sql-to-ts")!, // Free: SQL → TS
    kernels.find((k) => k.id === "prisma-to-ts")!, // Free: Prisma → TS
    kernels.find((k) => k.id === "sql-to-zod")!, // Paid: SQL → Zod
    kernels.find((k) => k.id === "prisma-to-zod")!, // Paid: Prisma → Zod
  ];

  return (
    <section id="pricing" className="py-20 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            Kernels
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            Tiny pipelines,{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              instant code
            </span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground text-balance">
            Each kernel is a visual compiler pipeline. Paste your schema, hit
            compile, download production-ready code. Free kernels to start,
            premium when you need more.
          </p>
        </div>

        {/* Cards */}
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((kernel) => {
            const isPaid = !kernel.free;
            return (
              <Card
                key={kernel.id}
                className={`relative flex flex-col overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm transition-all duration-300 hover:border-primary/50 ${
                  isPaid
                    ? "ring-2 ring-primary/30 shadow-xl shadow-primary/5"
                    : ""
                }`}
              >
                {isPaid && (
                  <div className="absolute top-0 right-0">
                    <Badge
                      variant="primary"
                      className="rounded-none rounded-bl-lg px-3 py-1"
                    >
                      Premium
                    </Badge>
                  </div>
                )}
                {!isPaid && (
                  <div className="absolute top-0 right-0">
                    <Badge
                      variant="default"
                      className="rounded-none rounded-bl-lg px-3 py-1"
                    >
                      Free
                    </Badge>
                  </div>
                )}
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg">{kernel.name}</CardTitle>
                  <CardDescription className="text-sm leading-relaxed">
                    {kernel.description}
                  </CardDescription>
                  {/* Price */}
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-bold tracking-tight text-foreground">
                      {kernel.free ? "Free" : `$${kernel.priceCents! / 100}`}
                    </span>
                    {isPaid && (
                      <span className="text-sm text-muted-foreground">
                        /one-time
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col gap-6 pt-0">
                  {/* Features */}
                  <ul className="flex flex-1 flex-col gap-3">
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      <span className="text-sm text-muted-foreground">
                        Input: {kernel.inputHint.split(" ")[0]}
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      <span className="text-sm text-muted-foreground">
                        Output:{" "}
                        {kernel.graph.nodes.find((n) => n.kind === "output")
                          ?.config.filename ?? "code"}
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      <span className="text-sm text-muted-foreground">
                        {kernel.graph.nodes.length} pipeline nodes
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      <span className="text-sm text-muted-foreground">
                        Unlimited compilations
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      <span className="text-sm text-muted-foreground">
                        Lifetime updates
                      </span>
                    </li>
                  </ul>
                  {/* CTA */}
                  <div className="mt-auto pt-2">
                    {kernel.free ? (
                      <Button variant="outline" className="w-full" asChild>
                        <Link href="/editor">Try Free</Link>
                      </Button>
                    ) : (
                      <Button variant="primary" className="w-full" asChild>
                        <Link href={`/store/checkout?kernel=${kernel.id}`}>
                          Buy for ${kernel.priceCents! / 100}
                        </Link>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* View all link */}
        <div className="mt-10 text-center">
          <Button variant="ghost" size="lg" asChild>
            <Link href="/store">View all {kernels.length} kernels →</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
