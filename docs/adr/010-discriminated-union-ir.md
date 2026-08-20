# Discriminated union IR replaces stringified JSON

The old compiler passed stringified JSON between stages, with optional fields and an index signature `[key: string]: unknown`. The new IR is a discriminated union (`ParsedInput` / `ProcessedIR`) where each input format gets its own type-safe shape. No optional fields on unions, no index signature, exhaustive narrowing. This makes illegal states unrepresentable — you can't accidentally process a `sql-ddl` IR as if it were `prisma`.
