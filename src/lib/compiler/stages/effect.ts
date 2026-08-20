// ─── Effect Bridge ────────────────────────────────────────────────────────────
// The compiler is a pure, fallible pipeline. Every stage is an Effect with a
// `never` requirement — no I/O, no dependencies, just typed computation that
// can fail with a DomainError. Errors short-circuit automatically via `yield*`
// in the engine's Effect.gen, so no manual `if (!ok) return` plumbing.

import { Effect } from "effect";
import type { Result, DomainError } from "../../../domain/types";

export const toEffect = <T>(
  r: Result<T, DomainError>,
): Effect.Effect<T, DomainError, never> =>
  r.ok ? Effect.succeed(r.value) : Effect.fail(r.error);
