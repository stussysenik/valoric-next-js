import { FileInput, Play, Download } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

const steps = [
  {
    number: "01",
    icon: FileInput,
    title: "Paste Your Schema",
    description:
      "SQL DDL, Prisma schema, JSON Schema, GraphQL types, or OpenAPI spec — paste it into the input panel.",
  },
  {
    number: "02",
    icon: Play,
    title: "Hit Compile",
    description:
      "The kernel pipeline runs in your browser: parse, validate, transform, and generate. No server round-trip.",
  },
  {
    number: "03",
    icon: Download,
    title: "Download Code",
    description:
      "Get TypeScript, Rust, Go, Python, Zod, SQL, React hooks, or an API client. Production-ready in seconds.",
  },
];

export function HowItWorks() {
  return (
    <section className="py-20 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            How It Works
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            Schema in,{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              code out
            </span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground text-balance">
            Three steps from your database schema to typed, production-ready
            code in nine languages.
          </p>
        </div>

        {/* Steps */}
        <div className="relative mt-16 grid gap-8 lg:grid-cols-3">
          {/* Connecting line (desktop only) */}
          <div className="pointer-events-none absolute top-24 left-[16.5%] right-[16.5%] hidden h-px bg-gradient-to-r from-transparent via-border to-transparent lg:block" />

          {steps.map((step) => (
            <Card
              key={step.number}
              className="group relative overflow-hidden border-border/50 bg-card/50 text-center backdrop-blur-sm transition-all duration-300 hover:border-primary/50"
            >
              <CardHeader className="items-center pb-2">
                {/* Number badge */}
                <div className="relative mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-border/50 bg-background">
                  <step.icon className="h-7 w-7 text-primary" />
                  <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-lg shadow-primary/30">
                    {step.number}
                  </span>
                </div>
                <CardTitle className="text-xl">{step.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">
                  {step.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
