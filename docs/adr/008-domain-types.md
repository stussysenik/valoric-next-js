# Domain types encode ubiquitous language

Created `src/domain/types.ts` with branded ID types, discriminated unions for state machines, and a `Result<T, E>` type for exhaustive error handling. The compiler types in `src/lib/compiler/types.ts` now import from domain types instead of defining their own. All entities from CONTEXT.md (Project, Source, Pipeline, Build, Generation, Product, Purchase, License, User, Organization, Membership) are now represented in code with their invariants encoded in the type system.
