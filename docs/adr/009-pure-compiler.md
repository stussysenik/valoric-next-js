# Compiler is a pure function

The `compile()` function in `src/lib/compiler/engine.ts` is now a pure function: `CompilerGraph × string → CompileOutput`. It returns a `Result<CompileResult, DomainError>` instead of throwing exceptions. This makes the compiler deterministic — same inputs always produce same output — which is the core thesis for charging enterprise customers. No I/O, no randomness, no side effects.
