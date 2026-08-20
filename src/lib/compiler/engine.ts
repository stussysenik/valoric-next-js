// ─── Compile Engine ───────────────────────────────────────────────────────────
// Pure function: CompilerGraph × string → CompileOutput
// Deterministic: same graph + same input = same output. Always. No exceptions.
//
// Internally the pipeline is composed with Effect. Each stage is
// Effect<A, DomainError, never> — a pure, fallible computation with no I/O.
// `yield*` short-circuits on the first error, so the manual `if (!ok) return`
// plumbing is gone. compile() runs the effect synchronously and exposes the
// same CompileOutput (Result) type as before — the public API is unchanged.

import { Effect, Either } from "effect";
import type {
  CompilerGraph,
  CompileResult,
  CompileOutput,
  NodeId,
  ProcessedIR,
} from "./types";
import type { CompilerNode, Result, DomainError } from "../../domain/types";
import { err } from "../../domain/types";
import { runInputStage } from "./stages/input";
import { runProcessStage } from "./stages/process";
import { runOutputStage } from "./stages/output";
import type { ParsedInput } from "./types";
import { toEffect } from "./stages/effect";

// ─── Topological Sort ─────────────────────────────────────────────────────────
// Kahn's algorithm: find nodes with no incoming edges, consume them,
// reduce the graph. Detects cycles (which would be an invalid pipeline).

function topologicalSort(
  graph: CompilerGraph,
): Result<CompilerNode[], DomainError> {
  const incoming = new Map<NodeId, number>();
  const nodeMap = new Map<NodeId, CompilerNode>();

  for (const node of graph.nodes) {
    incoming.set(node.id, 0);
    nodeMap.set(node.id, node);
  }

  for (const edge of graph.edges) {
    const count = incoming.get(edge.target) ?? 0;
    incoming.set(edge.target, count + 1);
  }

  const queue: NodeId[] = [];
  for (const [id, count] of incoming) {
    if (count === 0) queue.push(id);
  }

  const result: CompilerNode[] = [];
  while (queue.length > 0) {
    const id = queue.shift()!;
    const node = nodeMap.get(id);
    if (!node) continue;
    result.push(node);

    for (const edge of graph.edges) {
      if (edge.source === id) {
        const newCount = (incoming.get(edge.target) ?? 1) - 1;
        incoming.set(edge.target, newCount);
        if (newCount === 0) queue.push(edge.target);
      }
    }
  }

  if (result.length !== graph.nodes.length) {
    return {
      ok: false,
      error: {
        _tag: "CycleDetected",
        message: "Cycle detected — pipeline graph must be a DAG",
      },
    };
  }

  return { ok: true, value: result };
}

// ─── Validate Graph Structure ─────────────────────────────────────────────────
// Ensures the graph has at least one output node and all edges reference valid nodes.

function validateGraph(graph: CompilerGraph): DomainError | null {
  const hasOutput = graph.nodes.some((n: CompilerNode) => n.kind === "output");
  if (!hasOutput) {
    return {
      _tag: "NoOutputNode",
      message: "No output node found in pipeline graph",
    };
  }

  const nodeIds = new Set(graph.nodes.map((n: CompilerNode) => n.id));
  for (const edge of graph.edges) {
    if (!nodeIds.has(edge.source)) {
      return {
        _tag: "InvalidGraph",
        message: `Edge references unknown source node: ${edge.source}`,
      };
    }
    if (!nodeIds.has(edge.target)) {
      return {
        _tag: "InvalidGraph",
        message: `Edge references unknown target node: ${edge.target}`,
      };
    }
  }

  return null;
}

// ─── Compile (the core) ───────────────────────────────────────────────────────
// Walk the sorted graph. Each stage receives the accumulated IR from upstream nodes.
// The final output node produces the CompileResult.
//
// This is a pure function — no I/O, no randomness, no side effects.
// Same inputs always produce same output. That's what makes it deterministic.

export function compile(graph: CompilerGraph, rawInput: string): CompileOutput {
  const program = Effect.gen(function* () {
    // Step 1: Validate graph structure
    const validationError = validateGraph(graph);
    if (validationError) {
      return yield* toEffect(err(validationError));
    }

    // Step 2: Topological sort
    const sorted = yield* toEffect(topologicalSort(graph));

    // Step 3: Execute nodes in order
    const context = new Map<NodeId, ProcessedIR>();
    const passes: string[] = [];

    for (const node of sorted) {
      // Gather inputs from upstream nodes
      const upstreamEdges = graph.edges.filter((e) => e.target === node.id);
      const upstreamNode =
        upstreamEdges.length > 0 ? upstreamEdges[0].source : null;
      const upstreamIR = upstreamNode
        ? (context.get(upstreamNode) ?? null)
        : null;

      switch (node.kind) {
        case "input": {
          // Input stage: raw string → ParsedInput (becomes ProcessedIR for downstream)
          const inputResult = yield* runInputStage(node, rawInput);
          // Cast: ParsedInput is a valid ProcessedIR (unprocessed)
          context.set(node.id, inputResult as unknown as ProcessedIR);
          passes.push(`input:${node.operation}`);
          break;
        }

        case "process": {
          // Process stage: ProcessedIR → ProcessedIR
          if (!upstreamIR) {
            return yield* toEffect(
              err({
                _tag: "InvalidGraph",
                message: `Process node ${node.id} has no upstream input`,
              }),
            );
          }
          const processResult = yield* runProcessStage(
            node,
            upstreamIR as ParsedInput,
          );
          context.set(node.id, processResult);
          passes.push(`process:${node.operation}`);
          break;
        }

        case "output": {
          // Output stage: ProcessedIR → CompileResult
          if (!upstreamIR) {
            return yield* toEffect(
              err({
                _tag: "InvalidGraph",
                message: `Output node ${node.id} has no upstream input`,
              }),
            );
          }
          return yield* runOutputStage(node, upstreamIR, graph, passes);
        }

        default: {
          // TypeScript narrows node to never here — all valid kinds are handled
          return yield* toEffect(
            err({ _tag: "UnknownNodeKind", message: "Unknown node kind" }),
          );
        }
      }
    }

    // Should never reach here — output node returns directly
    return yield* toEffect(
      err({
        _tag: "NoOutputNode",
        message: "No output node found in pipeline graph",
      }),
    );
  });

  // Run the pure effect synchronously. Effect.either turns the DomainError channel
  // into a Left, so the result is Either<CompileResult, DomainError> — never throws.
  const either = Effect.runSync(Effect.either(program));
  return Either.isRight(either)
    ? { ok: true, value: either.right }
    : { ok: false, error: either.left };
}

// ─── Convenience wrapper for backward compatibility ───────────────────────────

export function compileOrThrow(
  graph: CompilerGraph,
  rawInput: string,
): CompileResult {
  const result = compile(graph, rawInput);
  if (!result.ok) {
    const msg =
      result.error._tag === "ValidationFailed"
        ? result.error.warnings.join(", ")
        : "message" in result.error
          ? (result.error as { message: string }).message
          : "Unknown error";
    throw new Error(msg);
  }
  return result.value;
}
