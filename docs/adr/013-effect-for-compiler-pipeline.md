# ADR-013: Effect for the compiler pipeline

Status: Accepted
Date: 2026-08-20

## Context

The compiler is a fallible pipeline: `Input → Process → Output`, each stage able to fail with a `DomainError`. The original implementation threaded a custom `Result<T, DomainError>` type through every stage with manual `if (!ok) return error` plumbing — repetitive, and easy to miss a branch.

We wanted the error-short-circuiting to be structural, not something each author has to remember.

## Decision

Model every compiler stage as `Effect<A, DomainError, never>` — a pure, typed, fallible computation with **no I/O** (`never` requirement).

- `runInputStage`, `runProcessStage`, `runOutputStage` each return an `Effect`.
- The engine (`compile()`) orchestrates them inside `Effect.gen`, using `yield*` to run a stage. The first failure short-circuits the whole generator automatically.
- `compile()` keeps the public `CompileOutput` (Result) signature by running `Effect.runSync(Effect.either(program))` and mapping the `Either` back to a `Result`. The page and engine tests are unchanged.
- Pure parsers and generators are untouched — they still return `Result`, lifted into Effect via a small `toEffect` bridge.

The `DomainError` channel of the effect is exactly the existing `DomainError` union. No new error types.

## Consequences

- **Error handling is structural.** You cannot "forget" to propagate a stage failure — `yield*` does it. The manual `if (!ok) return toOutput(...)` chain in the engine is gone.
- **`never` requirement documents purity.** A stage that needs I/O (e.g. the future Cerebras AI generation) would change its requirement from `never` to a service type, and the type checker would force the engine to provide it. This is the seam for ADR future work (AI Generation).
- **Public API unchanged.** `compile(graph, input)` still returns `CompileOutput`. No caller besides the stage tests noticed.
- **One new test helper.** `runEffect(effect)` runs a pure effect to a `Result` for the stage tests, which now call Effects instead of Results.

## Rejected alternatives

- **Keep Result, add a `pipe`/`fold` helper.** Still manual — the author must call it. Effect's `gen` is the same idea but compiler-enforced.
- **Throw exceptions.** Breaks determinism, breaks the "no hidden I/O" guarantee, and the whole point of the type-safe `DomainError` union is to make errors explicit.
