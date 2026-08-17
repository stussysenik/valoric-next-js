"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const faqs = [
  {
    question: "What is a kernel?",
    answer:
      "A kernel is a visual compiler pipeline — a directed graph of Input → Process → Output nodes. Each kernel transforms a specific input format (SQL DDL, Prisma schema, JSON Schema, GraphQL, OpenAPI) into a specific output format (TypeScript, Rust, Go, Python, Zod, React hooks, API clients). You paste your schema, hit compile, and download generated code.",
  },
  {
    question: "What does '100% client-side' mean?",
    answer:
      "Your schema never leaves the browser. All compilation runs locally using JavaScript — no server, no API calls, no data storage. Your database schemas and API specs stay completely private on your machine.",
  },
  {
    question: "What's the difference between free and premium kernels?",
    answer:
      "Free kernels cover the most common transformations (SQL → TypeScript, Prisma → TypeScript, JSON Schema → TypeScript). Premium kernels cover advanced targets like Rust, Go, Python, Zod validation, React hooks, and API clients. Each premium kernel is a one-time purchase with lifetime updates.",
  },
  {
    question: "Can I customize a kernel's pipeline?",
    answer:
      "Yes. Every kernel's visual graph is fully editable in the editor. You can add, remove, or reconfigure nodes. The pre-built templates are starting points — tweak them to match your exact output format and naming conventions.",
  },
  {
    question: "What if the generated code isn't quite right?",
    answer:
      "Kernels produce clean, idiomatic code for standard cases. For edge cases, you can adjust the pipeline or post-process the output. We also offer a 30-day money-back guarantee on all premium kernels — if it doesn't work for you, we refund, no questions asked.",
  },
  {
    question: "Do I need a Stripe account to buy?",
    answer:
      "No. We use Stripe Payment Links for checkout — you just enter your card details on a secure Stripe page. No account creation required. After payment, you get instant access to the kernel in the editor.",
  },
];

function FAQItem({
  question,
  answer,
  isOpen,
  onToggle,
}: {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border-b border-border/50">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-primary"
      >
        <span className="text-base font-medium sm:text-lg">{question}</span>
        <ChevronDown
          className={cn(
            "h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300",
            isOpen && "rotate-180 text-primary",
          )}
        />
      </button>
      <div
        className={cn(
          "grid transition-all duration-300 ease-in-out",
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <p className="pb-5 text-base leading-relaxed text-muted-foreground">
            {answer}
          </p>
        </div>
      </div>
    </div>
  );
}

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-20 sm:py-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            FAQ
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Frequently asked{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              questions
            </span>
          </h2>
        </div>

        {/* Accordion */}
        <div className="mt-12">
          {faqs.map((faq, i) => (
            <FAQItem
              key={i}
              question={faq.question}
              answer={faq.answer}
              isOpen={openIndex === i}
              onToggle={() => setOpenIndex(openIndex === i ? null : i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
