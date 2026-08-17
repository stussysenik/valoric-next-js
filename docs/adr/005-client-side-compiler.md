# ADR-005: Client-Side Compiler Execution

## Status

Accepted

## Context

The compiler engine (deterministic pipeline execution) needs a runtime. Options:

1. **Server-side** (API call, serverless function)
2. **Client-side** (browser, WebAssembly in future)
3. **Hybrid** (simple pipelines client-side, complex ones server-side)

## Decision

**Client-side execution** for all deterministic pipelines. Server-side only for AI generation.

## Rationale

- **Zero server cost for deterministic generation**. Compilation is pure computation — no I/O, no database. Running it in the browser costs us nothing.
- **Instant feedback**. No network round-trip. Users see results immediately.
- **Scales infinitely**. Client-side execution means our server costs don't grow with generation volume.
- **Privacy**. Schemas never leave the user's browser for deterministic generation. This is a selling point for security-conscious teams.
- **WebAssembly future**. We can compile the Rust/WASM core to the browser for even better performance without changing the architecture.

## Consequences

- Bundle size increases (compiler code ships to client)
- Limited by browser memory for very large schemas
- Cannot cache/share compilation results server-side (must do it client-side or via API)
- Debugging client-side errors is harder than server-side

## Related

- ADR-001 (Schema-First Generation)
- SPEC.md §6.3 (Compiler)
