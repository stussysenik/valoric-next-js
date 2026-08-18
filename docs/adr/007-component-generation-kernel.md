# ADR-007: Component Generation Kernel (The Chargeable Wedge)

## Status

Proposed

## Context

All 12 existing kernels generate **types or schemas** — commodity output that free tools already do. The highest-value, most chargeable kernel is one that generates **actual React components** from a spec. This is what developers will pay for: not another SQL→TS generator, but a kernel that outputs production-ready TSX with Tailwind styling, TypeScript props, and accessibility.

## Decision

**Build the Component Generation Kernel as the primary chargeable product.** Input is a JSON spec describing a UI component. Output is a production-ready React component (TSX). This kernel is the wedge: free for simple components, paid for complex ones, AI for natural-language→component.

## The Spec Format (Input)

A component spec is a JSON object describing structure, content, and styling:

```json
{
  "name": "PricingCard",
  "props": [
    { "name": "title", "type": "string", "required": true },
    { "name": "price", "type": "string", "required": true },
    { "name": "features", "type": "string[]", "required": true },
    { "name": "highlighted", "type": "boolean", "default": false }
  ],
  "variant": "card",
  "elements": [
    { "type": "h3", "content": "{{title}}", "class": "text-xl font-bold" },
    { "type": "p", "content": "{{price}}", "class": "text-3xl font-extrabold" },
    {
      "type": "ul",
      "items": "{{features}}",
      "itemClass": "flex items-center gap-2 text-sm text-muted-foreground",
      "class": "space-y-3"
    },
    {
      "type": "button",
      "content": "Get Started",
      "class": "w-full mt-6",
      "variant": "primary"
    }
  ]
}
```

## The Output (Generated TSX)

```tsx
import { cn } from "@/lib/utils";

interface PricingCardProps {
  title: string;
  price: string;
  features: string[];
  highlighted?: boolean;
}

export function PricingCard({
  title,
  price,
  features,
  highlighted = false,
}: PricingCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border p-6",
        highlighted ? "border-primary ring-2 ring-primary/20" : "border-border",
      )}
    >
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="text-3xl font-extrabold">{price}</p>
      <ul className="space-y-3">
        {features.map((feature, i) => (
          <li
            key={i}
            className="flex items-center gap-2 text-sm text-muted-foreground"
          >
            {feature}
          </li>
        ))}
      </ul>
      <button className="w-full mt-6">Get Started</button>
    </div>
  );
}
```

## Why This Is Chargeable

| Kernel Type              | Value to User               | Willingness to Pay |
| ------------------------ | --------------------------- | ------------------ |
| SQL → TS interfaces      | Low (free tools exist)      | $0                 |
| Prisma → Zod             | Low-medium (one-liner)      | $0–$3              |
| **Component Spec → TSX** | **High (saves 1–3 hours)**  | **$5–$20**         |
| Section Spec → TSX       | Very High (saves 3–8 hours) | $20–$50            |
| Page Spec → TSX          | Very High (saves 1–2 days)  | $50–$200           |

The value proposition: **"Describe your component. Get production-ready code in seconds."**

## Tier Structure

| Tier | Component Complexity                         | Price                             |
| ---- | -------------------------------------------- | --------------------------------- |
| Free | 1–3 elements, no conditionals, no loops      | $0                                |
| Pro  | Full elements, conditionals, loops, slots    | $9 one-time or included in $29/mo |
| AI   | Natural language → spec → component          | 5 credits/generation              |
| Team | Shared component library, design system sync | Included in $49/seat/mo           |

## Kernel Graph

```
[Input: component-spec] → [Process: validate] → [Process: transform] → [Output: react-component]
```

- **Input Node** (`component-spec`): Parses JSON spec. Validates required fields. Normalizes.
- **Process Node** (`validate`): Checks spec validity. Resolves prop references. Validates element types against allowlist.
- **Process Node** (`transform`): Maps spec to IR. Handles variants, conditionals, loops. Applies Tailwind class merging.
- **Output Node** (`react-component`): Generates TSX. Emits props interface. Applies formatting.

## What Makes It Production-Ready

1. **TypeScript props interface** — generated from spec, strict types, JSDoc comments
2. **Tailwind CSS classes** — from spec, merged with `cn()` for conditional styling
3. **Accessibility** — semantic HTML, ARIA labels where needed, keyboard-navigable elements
4. **shadcn/ui alignment** — uses `cn()` pattern, `classVarianceAuthoring` for variants
5. **Import structure** — proper `@/` path aliases, co-located styles

## Implementation Phases

### Phase A: Core Kernel (this spec)

- JSON spec parser (input stage)
- Spec validator (process stage)
- TSX code generator (output stage)
- `component-spec` operation in the compiler engine
- One example kernel in the store

### Phase B: Enhanced Output

- Variant support (CVA-style `cva()` generation)
- Slot support (for composition patterns)
- Icon integration (Lucide icon names → imports)
- Responsive class generation

### Phase C: AI Generation

- Natural language prompt → JSON spec (via LLM)
- Spec validation + retry on malformed output
- Credit metering

### Phase D: Sections & Pages

- Section spec (composition of components)
- Page spec (layout + sections + data fetching)
- Full app scaffold (page + API route + schema)

## Consequences

- This becomes the **primary product** — the thing on the landing page, the thing in the demo, the thing people pay for
- Existing type-generation kernels remain as free top-of-funnel
- The store reorganizes around: Free types → Paid components → AI generation → Team libraries
- North Star metric shifts from "generations" to "components generated" (higher value per generation)

## Related

- ADR-006 (Next.js as primary target)
- SPEC.md §4.1 (Compiler Engine)
- CONTEXT.md (domain model: Kernel, Build, Source)
- `src/lib/kernels/index.ts` (kernel registry)
- `src/lib/compiler/stages/output.ts` (output generators)
