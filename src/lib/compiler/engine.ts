import type {
  CompilerGraph,
  CompilerNode,
  CompileResult,
  CompileError,
  NodeId,
} from "./types";
import { runInputStage } from "./stages/input";
import { runProcessStage } from "./stages/process";
import { runOutputStage } from "./stages/output";

// ─── Topological Sort ─────────────────────────────────────────────────────────
// Kahn's algorithm: find nodes with no incoming edges, consume them,
// reduce the graph. Detects cycles (which would be an invalid kernel).

function topologicalSort(graph: CompilerGraph): CompilerNode[] {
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
    throw {
      message: "Cycle detected — kernel graph must be a DAG",
    } as CompileError;
  }

  return result;
}

// ─── Compile ──────────────────────────────────────────────────────────────────
// Walk the sorted graph. Each stage receives the accumulated context
// (data from upstream nodes) and returns transformed data.
// The final output node produces the CompileResult.

export function compile(graph: CompilerGraph, rawInput: string): CompileResult {
  const sorted = topologicalSort(graph);
  const context = new Map<NodeId, string>();
  const passes: string[] = [];

  for (const node of sorted) {
    // Gather inputs from upstream nodes
    const upstreamEdges = graph.edges.filter((e) => e.target === node.id);
    const inputs = upstreamEdges.map((e) => context.get(e.source) ?? "");

    // The primary input: first upstream, or the raw input for root nodes
    const primary = inputs.length > 0 ? inputs[0] : rawInput;

    let output: string;

    switch (node.kind) {
      case "input":
        output = runInputStage(node, primary);
        passes.push(`input:${node.operation}`);
        break;
      case "process":
        output = runProcessStage(node, primary);
        passes.push(`process:${node.operation}`);
        break;
      case "output":
        return runOutputStage(node, primary, rawInput, graph, passes);
      default:
        throw {
          nodeId: node.id,
          message: `Unknown node kind: ${node.kind}`,
        } as CompileError;
    }

    context.set(node.id, output);
  }

  throw { message: "No output node found in kernel graph" } as CompileError;
}
