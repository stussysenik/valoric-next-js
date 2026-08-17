// ─── Compiler Types ───────────────────────────────────────────────────────────
// A tiny kernel is a directed acyclic graph of compilation stages.
// Input → Process → Output. Each node transforms data and passes it forward.

export type NodeId = string;

export type CompilerNodeKind = "input" | "process" | "output";

export interface CompilerNode {
  id: NodeId;
  kind: CompilerNodeKind;
  /** What this node does — determines which compiler function runs */
  operation: string;
  /** Arbitrary config: labels, formats, options */
  config: Record<string, string>;
}

export interface CompilerEdge {
  source: NodeId;
  target: NodeId;
}

export interface CompilerGraph {
  name: string;
  nodes: CompilerNode[];
  edges: CompilerEdge[];
}

export interface CompileResult {
  /** The generated code string — what the user actually downloads */
  code: string;
  /** The target format: "typescript" | "javascript" | "sql" | etc. */
  format: string;
  /** Human-readable name for the output file */
  filename: string;
  /** Metadata about what was compiled */
  stats: {
    nodeCount: number;
    inputBytes: number;
    outputLines: number;
    passes: string[];
  };
}

export interface CompileError {
  nodeId?: NodeId;
  message: string;
}
