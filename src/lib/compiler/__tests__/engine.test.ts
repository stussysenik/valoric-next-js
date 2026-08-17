import { describe, it, expect } from "vitest";
import { compile } from "../engine";
import type { CompilerGraph } from "../types";

function makeGraph(overrides: Partial<CompilerGraph> = {}): CompilerGraph {
  return {
    name: "test-kernel",
    nodes: [],
    edges: [],
    ...overrides,
  };
}

function makeNode(
  id: string,
  kind: "input" | "process" | "output",
  operation: string,
  config: Record<string, string> = {},
) {
  return { id, kind, operation, config };
}

describe("compile()", () => {
  it("produces correct CompileResult for linear graph (input → output)", () => {
    const graph = makeGraph({
      nodes: [
        makeNode("in", "input", "sql-ddl"),
        makeNode("out", "output", "typescript", { filename: "types.ts" }),
      ],
      edges: [{ source: "in", target: "out" }],
    });

    const result = compile(graph, "CREATE TABLE users (id INT);");

    expect(result.code).toContain("Users");
    expect(result.format).toBe("typescript");
    expect(result.filename).toBe("types.ts");
    expect(result.stats.nodeCount).toBe(2);
    expect(result.stats.passes).toContain("input:sql-ddl");
  });

  it("gathers upstream context for multi-input graph", () => {
    const graph = makeGraph({
      nodes: [
        makeNode("in", "input", "sql-ddl"),
        makeNode("proc", "process", "validate"),
        makeNode("out", "output", "typescript"),
      ],
      edges: [
        { source: "in", target: "proc" },
        { source: "proc", target: "out" },
      ],
    });

    const result = compile(graph, "CREATE TABLE posts (id INT);");

    expect(result.code).toContain("Posts");
    expect(result.stats.passes).toEqual(["input:sql-ddl", "process:validate"]);
  });

  it("detects cycles and throws CompileError", () => {
    const graph = makeGraph({
      nodes: [
        makeNode("a", "input", "sql-ddl"),
        makeNode("b", "process", "validate"),
      ],
      edges: [
        { source: "a", target: "b" },
        { source: "b", target: "a" },
      ],
    });

    expect(() => compile(graph, "CREATE TABLE t (id INT);")).toThrow(
      "Cycle detected",
    );
  });

  it("throws CompileError when no output node exists", () => {
    const graph = makeGraph({
      nodes: [makeNode("in", "input", "sql-ddl")],
      edges: [],
    });

    expect(() => compile(graph, "CREATE TABLE t (id INT);")).toThrow(
      "No output node found",
    );
  });

  it("throws CompileError with nodeId for unknown node kind", () => {
    const graph = makeGraph({
      nodes: [
        { id: "weird", kind: "unknown" as never, operation: "x", config: {} },
      ],
      edges: [],
    });

    expect(() => compile(graph, "")).toThrow("Unknown node kind");
  });

  it("root node receives rawInput as primary", () => {
    const graph = makeGraph({
      nodes: [
        makeNode("in", "input", "sql-ddl"),
        makeNode("out", "output", "typescript"),
      ],
      edges: [{ source: "in", target: "out" }],
    });

    const result = compile(
      graph,
      "CREATE TABLE custom_table (name VARCHAR(100));",
    );

    expect(result.code).toContain("CustomTable");
  });

  it("records execution order in stats.passes", () => {
    const graph = makeGraph({
      nodes: [
        makeNode("in", "input", "sql-ddl"),
        makeNode("opt", "process", "optimize"),
        makeNode("val", "process", "validate"),
        makeNode("out", "output", "typescript"),
      ],
      edges: [
        { source: "in", target: "opt" },
        { source: "opt", target: "val" },
        { source: "val", target: "out" },
      ],
    });

    const result = compile(graph, "CREATE TABLE items (id INT);");

    expect(result.stats.passes).toEqual([
      "input:sql-ddl",
      "process:optimize",
      "process:validate",
    ]);
  });

  it("throws on empty graph", () => {
    const graph = makeGraph({ nodes: [], edges: [] });

    expect(() => compile(graph, "")).toThrow("No output node found");
  });
});
