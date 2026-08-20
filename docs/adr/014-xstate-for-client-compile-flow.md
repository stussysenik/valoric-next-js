# ADR-014: XState for the client compile flow

Status: Accepted
Date: 2026-08-20

## Context

The compile button on the page was driven by a hand-rolled `useState<boolean>` for `compiling`, plus separate `useState` for `output`/`filename`/`error`. This made the flow's states implicit: double-submit prevention relied on reading a boolean at the right moment, and error/success/loading were scattered across independent flags that could (in principle) combine into impossible states (e.g. `compiling && error`).

## Decision

Model the compile flow as an XState state machine:

```
idle ──COMPILE──▶ compiling ──(ok)──▶ success ──RESET/COMPILE──▶ …
                       └──(err)──▶  error  ──RESET/COMPILE──▶ …
```

- `compiling` runs the pure `compile()` as an entry action, assigns the result, then routes to `success` or `error` via guards. No event is emitted for the transition — it's deterministic.
- `COMPILE` is only handled in `idle`/`success`/`error`, **never** in `compiling`. Double-submits are impossible by construction, not by a flag check.
- A thin React hook (`useCompileMachine`) exposes `{ state, compile, reset }` so the component stays dumb — it renders state and dispatches intents.

## Consequences

- **Impossible states are unrepresentable.** You cannot be `compiling` and `error` at once; you cannot double-submit. The state machine is the source of truth.
- **The component is simpler.** It deletes the `useState` cluster and the manual `handleCompile` result-unpacking. The machine owns the flow; the page owns rendering.
- **Testable in isolation.** The machine has no React dependency and can be unit-tested with `createActor` (future work) independent of the UI.

## Rejected alternatives

- **Keep the boolean, guard double-submit in the handler.** Works, but the guard is a runtime check that a refactor can silently drop. The machine makes it structural.
- **useReducer.** Closer, but reducer state is still flat flags; nothing stops a bad dispatch from producing `compiling && error`. XState's state map is the difference.
