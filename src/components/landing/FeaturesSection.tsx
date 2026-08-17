import { Code2, Database, Zap, FileCode2, Layers, Braces } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

const KERNEL_FEATURES = [
  {
    title: "SQL DDL → Any Language",
    description:
      "Paste CREATE TABLE statements. Generate TypeScript interfaces, Rust structs, Go structs, Python dataclasses, or Zod schemas automatically.",
    icon: Database,
  },
  {
    title: "Prisma Schema → Types & Hooks",
    description:
      "Convert Prisma models to standalone TypeScript interfaces, Zod validation schemas, or React data-fetching hooks for any API.",
    icon: Layers,
  },
  {
    title: "JSON Schema → TypeScript",
    description:
      "Paste a JSON Schema. Get fully typed interfaces with correct optional/required fields. Handles arrays, nested objects, and enums.",
    icon: Braces,
  },
  {
    title: "GraphQL → TypeScript Enums",
    description:
      "Extract types and enums from your GraphQL schema. Generate typed interfaces for every type with proper nullable handling.",
    icon: Code2,
  },
  {
    title: "OpenAPI → Typed API Client",
    description:
      "Paste an OpenAPI 3.x spec. Get a complete TypeScript API client with typed methods for every endpoint.",
    icon: FileCode2,
  },
  {
    title: "100% Client-Side",
    description:
      "No server round-trip. Your schema never leaves the browser. Compile instantly, download immediately. Private and fast.",
    icon: Zap,
  },
];

const gradientPairs = [
  "from-primary/20 to-accent/20",
  "from-accent/20 to-primary/20",
  "from-primary/15 to-primary/5",
  "from-accent/15 to-accent/5",
  "from-primary/20 to-accent/10",
  "from-accent/20 to-primary/10",
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            Kernels
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            12 pipelines,{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              9 output targets
            </span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground text-balance">
            Each kernel is a visual compiler pipeline that transforms your
            schema into production code. No boilerplate. No manual typing.
          </p>
        </div>

        {/* Card grid */}
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {KERNEL_FEATURES.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.title}
                className="group relative overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5"
              >
                <div
                  className={`pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-gradient-to-br ${gradientPairs[i]} opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100`}
                />
                <CardHeader>
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-border/50 bg-muted/50">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                  <CardDescription className="text-base leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
                <CardContent />
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
