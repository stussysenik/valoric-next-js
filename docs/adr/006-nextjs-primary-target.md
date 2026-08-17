# ADR-006: Next.js as Primary Export Target

## Status

Accepted

## Context

Generated applications need a target framework. Options:

1. **Next.js only** (deepest integration, most users)
2. **Multi-framework** (Next.js, Remix, SvelteKit, Nuxt)
3. **Framework-agnostic** (vanilla, configurable)

## Decision

**Next.js is the primary (Phase 1-3) and only (Phase 1-2) export target**. Multi-framework support in Phase 5.

## Rationale

- **Next.js dominates the React ecosystem**. 60%+ of new React projects use Next.js. Our hosting is Vercel (Next.js's creator). Alignment is total.
- **App Router is the future**. We target App Router (not Pages Router) for all new generation.
- **Multi-framework is expensive**. Each framework requires its own output templates, testing, and maintenance. The ROI isn't there until we have significant revenue.
- **Framework-agnostic output is too generic**. Users want idiomatic code for their framework, not lowest-common-denominator output.

## Consequences

- All generated apps use Next.js 16 + React 19 + TypeScript (strict)
- Tailwind CSS for styling (configurable in Phase 3)
- We explicitly do NOT support Remix, SvelteKit, or Nuxt until Phase 5
- Users wanting other frameworks can use the API and build their own adapters

## Related

- SPEC.md §6.1 (Frontend)
- SPEC.md §9 (Milestones)
