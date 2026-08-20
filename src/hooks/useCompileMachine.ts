// ─── useCompileMachine ────────────────────────────────────────────────────────
// React binding for the compile XState machine. Exposes the current state
// (idle | compiling | success | error), the produced code/filename/error, and
// the compile/reset senders. The component stays dumb — it renders state and
// dispatches intents.

import { useMachine } from "@xstate/react";
import { compileMachine, type CompileContext } from "../lib/compileMachine";

export type CompileState = CompileContext & {
  status: "idle" | "compiling" | "success" | "error";
  canCompile: boolean;
};

export function useCompileMachine() {
  const [state, send] = useMachine(compileMachine);

  const status = state.value as CompileState["status"];

  const value: CompileState = {
    ...state.context,
    status,
    // COMPILE is handled in idle/success/error but NOT compiling — that's
    // what makes double-submits impossible.
    canCompile: status !== "compiling",
  };

  return {
    state: value,
    compile: (graph: CompileContext["graph"], input: string) =>
      send({ type: "COMPILE", graph: graph!, input }),
    reset: () => send({ type: "RESET" }),
  };
}
