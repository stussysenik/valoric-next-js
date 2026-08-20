// ─── Compile Flow Machine ─────────────────────────────────────────────────────
// The compile flow as an XState state machine. Replaces a hand-rolled
// `compiling` boolean: double-submits are impossible because COMPILE is only
// handled in `idle`, and success/error/loading states are explicit and
// exhaustive.
//
//   idle ──COMPILE──▶ compiling ──(result ok)──▶ success
//                         └──(result err)───▶ error ──RESET──▶ idle
//
// The actual compile runs as a pure entry action in `compiling` — same
// `compile()` from the Effect engine, no behavior change.

import { createMachine, assign } from "xstate";
import type { CompilerGraph } from "./compiler/types";
import { compile } from "./compiler/engine";

export interface CompileContext {
  graph: CompilerGraph | null;
  input: string;
  code: string;
  filename: string;
  error: string;
}

type CompileEvent =
  { type: "COMPILE"; graph: CompilerGraph; input: string } | { type: "RESET" };

export const compileMachine = createMachine({
  id: "compile",
  types: {} as {
    context: CompileContext;
    events: CompileEvent;
  },
  context: {
    graph: null,
    input: "",
    code: "",
    filename: "",
    error: "",
  },
  initial: "idle",
  states: {
    idle: {
      on: {
        COMPILE: {
          target: "compiling",
          actions: assign({
            graph: ({ event }) => event.graph,
            input: ({ event }) => event.input,
            error: "",
            code: "",
            filename: "",
          }),
        },
      },
    },
    compiling: {
      // Run the pure compile on entry. Assign the raw result, then route
      // to success or error via guards — no event needed.
      entry: assign(({ context }) => {
        const graph = context.graph!;
        const result = compile(graph, context.input);
        if (!result.ok) {
          const msg =
            result.error._tag === "ValidationFailed"
              ? result.error.warnings.join(", ")
              : "message" in result.error
                ? (result.error as { message: string }).message
                : "Unknown error";
          return { error: msg, code: "", filename: "" };
        }
        return {
          code: result.value.code,
          filename: result.value.filename,
          error: "",
        };
      }),
      always: [
        {
          target: "success",
          guard: ({ context }) => context.error === "" && context.code !== "",
        },
        { target: "error" },
      ],
    },
    success: {
      on: {
        RESET: {
          target: "idle",
          actions: assign({ error: "", code: "", filename: "" }),
        },
        COMPILE: {
          target: "compiling",
          actions: assign({
            graph: ({ event }) => event.graph,
            input: ({ event }) => event.input,
            error: "",
            code: "",
            filename: "",
          }),
        },
      },
    },
    error: {
      on: {
        RESET: { target: "idle", actions: assign({ error: "" }) },
        COMPILE: {
          target: "compiling",
          actions: assign({
            graph: ({ event }) => event.graph,
            input: ({ event }) => event.input,
            error: "",
            code: "",
            filename: "",
          }),
        },
      },
    },
  },
});
