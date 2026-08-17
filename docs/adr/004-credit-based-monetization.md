# ADR-004: Credit-Based Monetization for AI Generation

## Status

Accepted

## Context

AI generation has real cost (LLM API calls). We need a monetization model that:

- Covers our costs
- Scales with usage
- Is predictable for users
- Doesn't punish light users

## Decision

**Hybrid model**: Subscription for access + credits for AI consumption.

- Subscription unlocks features and includes a monthly credit allowance
- AI generations consume credits (1 credit = simple generation, 5 credits = full-stack)
- Unused credits expire monthly (no rollover)
- Credit packs available for purchase (overage)

## Rationale

- **Subscription alone doesn't cover AI costs**. Heavy AI users would be unprofitable.
- **Pure usage-based is unpredictable**. Users hate surprise bills.
- **Credits are familiar**. GitHub Actions, OpenAI, Vercel all use credit-like systems.
- **Monthly reset encourages engagement**. Users return to use their allowance.
- **Credit packs capture overage revenue**. Power users who exceed their allowance pay more.

## Consequences

- Must implement credit tracking and metering
- Must handle credit exhaustion gracefully (clear upgrade path)
- Must prevent abuse (rate limiting, fraud detection)
- Financial reporting must track deferred revenue (prepaid credits)

## Related

- ADR-002 (AI Provider Strategy)
- SPEC.md §7 (Billing & Monetization)
