# ADR-002: AI Provider Strategy — Cerebras Primary, OpenAI Fallback

## Status

Accepted

## Context

AI generation requires an LLM provider. Options:

1. **OpenAI only** (GPT-4o) — expensive, rate-limited, vendor lock-in
2. **Cerebras only** — fast, cheap, but newer/smaller ecosystem
3. **Multi-model** — Cerebras primary, OpenAI fallback, Anthropic optional

## Decision

Use **Cerebras as primary** provider with **OpenAI as fallback**. Add Anthropic (Claude) as a user-selectable option in Phase 3.

## Rationale

- **Cerebras is fast and cheap**. Inference on their hardware is 3-5x faster than GPU-based providers. Cost per 1K tokens is significantly lower.
- **Code generation quality is competitive**. Llama 3.1 70B (Cerebras's primary model) performs well on code benchmarks.
- **Fallback is essential**. If Cerebras is down or returns low-quality output, we need a reliable backup. OpenAI is the safest fallback.
- **User choice matters**. Power users have model preferences. Offering choice (Phase 3) reduces churn.

## Consequences

- We must abstract the LLM interface (provider-agnostic)
- Prompt templates may need per-model tuning
- Cost tracking must be per-model (different $/token)
- Rate limiting strategy must account for two providers

## Related

- ADR-001 (Schema-First Generation)
- ADR-004 (Credit System)
