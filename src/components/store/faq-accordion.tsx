"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    question: "What's included?",
    answer:
      "Every purchase includes full source code, TypeScript definitions, documentation, and access to future updates. Where applicable, you also get Figma source files and a commercial usage license.",
  },
  {
    question: "Can I get a refund?",
    answer:
      "Yes — we offer a 14-day no-questions-asked refund policy. If a tool doesn't work for your stack, email us and we'll issue a full refund.",
  },
  {
    question: "Do you offer team plans?",
    answer:
      "Absolutely. Our Enterprise Bundle includes team sharing, seat management, and a dedicated support engineer. Contact us for custom volume pricing.",
  },
];

export default function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="flex flex-col gap-3">
      {FAQ_ITEMS.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div
            key={index}
            className={cn(
              "rounded-xl border border-border bg-card transition-all duration-200",
              isOpen && "border-primary/30",
            )}
          >
            <button
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="flex w-full items-center justify-between gap-4 p-5 text-left cursor-pointer"
            >
              <span className="text-base font-medium">{item.question}</span>
              <ChevronDown
                className={cn(
                  "w-5 h-5 text-muted-foreground transition-transform duration-200 shrink-0",
                  isOpen && "rotate-180 text-primary",
                )}
              />
            </button>
            <div
              className={cn(
                "overflow-hidden transition-all duration-300",
                isOpen ? "max-h-48 opacity-100" : "max-h-0 opacity-0",
              )}
            >
              <p className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed">
                {item.answer}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
