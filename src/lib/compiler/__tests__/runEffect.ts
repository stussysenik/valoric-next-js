// ─── Test helper ──────────────────────────────────────────────────────────────
// Stage functions now return Effect<A, DomainError, never>. This helper runs a
// pure effect synchronously and converts it back to the Result type the tests
// already assert against — so test logic stays identical; only the call site
// wraps the stage in runEffect(...).

import { Effect, Either } from "effect";
import type { DomainError } from "../../../domain/types";

export const runEffect = <A>(
  eff: Effect.Effect<A, DomainError, never>,
): { ok: true; value: A } | { ok: false; error: DomainError } => {
  const either = Effect.runSync(Effect.either(eff));
  return Either.isRight(either)
    ? { ok: true, value: either.right }
    : { ok: false, error: either.left };
};
