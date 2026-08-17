# ADR-001: Schema-First Generation as Primary Interface

## Status

Accepted

## Context

Valoric needs to decide what constitutes the primary input for code generation. Options:

1. **Natural language only** (like Lovable, v0)
2. **Schema/spec only** (deterministic compilers)
3. **Hybrid** (schema-first, AI for gaps)

## Decision

Adopt a **hybrid approach**: schema/spec generation is the deterministic core; AI generation handles natural-language input and fills gaps where schemas don't exist.

## Rationale

- **Deterministic generation is defensible**. Competitors using pure LLM generation suffer from inconsistency. Schema-first gives us reliable, testable output.
- **AI is table stakes**. Users expect to describe what they want. We can't ignore this.
- **Schemas are the source of truth**. Most developers already have schemas (SQL DDL, Prisma, OpenAPI). Converting existing artifacts is lower friction than writing prompts.
- **Quality control**. Schema validation + compiler correctness is easier to guarantee than LLM output quality.

## Consequences

- We must maintain a parser for each schema format (SQL DDL, Prisma, JSON Schema, OpenAPI, GraphQL)
- AI generation requires careful prompt engineering and validation
- Users with no schema must be guided toward creating one (or use AI to generate the schema first)

## Related

- ADR-002 (AI Provider Strategy)
- ADR-003 (Schema Format Priority)
