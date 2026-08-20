import { describe, it, expect } from "vitest";
import { compile } from "../engine";
import type { CompilerGraph, CompilerNode } from "../types";
import { createNodeId } from "../../../domain/types";

function makeGraph(overrides: Partial<CompilerGraph> = {}): CompilerGraph {
  return {
    name: "test-pipeline",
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
): CompilerNode {
  return {
    id: createNodeId(id),
    kind,
    operation,
    config,
  } as unknown as CompilerNode;
}

describe("compile()", () => {
  it("produces correct CompileResult for linear graph (input → output)", () => {
    const graph = makeGraph({
      nodes: [
        makeNode("in", "input", "sql-ddl"),
        makeNode("out", "output", "typescript", { filename: "types.ts" }),
      ],
      edges: [{ source: createNodeId("in"), target: createNodeId("out") }],
    });

    const result = compile(graph, "CREATE TABLE users (id INT);");

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.code).toContain("Users");
      expect(result.value.format).toBe("typescript");
      expect(result.value.filename).toBe("types.ts");
      expect(result.value.stats.nodeCount).toBe(2);
      expect(result.value.stats.passes).toContain("input:sql-ddl");
    }
  });

  it("gathers upstream context for multi-input graph", () => {
    const graph = makeGraph({
      nodes: [
        makeNode("in", "input", "sql-ddl"),
        makeNode("proc", "process", "validate"),
        makeNode("out", "output", "typescript"),
      ],
      edges: [
        { source: createNodeId("in"), target: createNodeId("proc") },
        { source: createNodeId("proc"), target: createNodeId("out") },
      ],
    });

    const result = compile(graph, "CREATE TABLE posts (id INT);");

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.code).toContain("Posts");
      expect(result.value.stats.passes).toEqual([
        "input:sql-ddl",
        "process:validate",
      ]);
    }
  });

  it("detects cycles and returns error result", () => {
    const graph = makeGraph({
      nodes: [
        makeNode("a", "input", "sql-ddl"),
        makeNode("b", "process", "validate"),
        makeNode("c", "process", "validate"),
        makeNode("out", "output", "typescript"),
      ],
      edges: [
        { source: createNodeId("a"), target: createNodeId("b") },
        { source: createNodeId("b"), target: createNodeId("c") },
        { source: createNodeId("c"), target: createNodeId("b") }, // cycle: b → c → b
        { source: createNodeId("c"), target: createNodeId("out") },
      ],
    });

    const result = compile(graph, "CREATE TABLE t (id INT);");

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error._tag).toBe("CycleDetected");
    }
  });

  it("returns error when no output node exists", () => {
    const graph = makeGraph({
      nodes: [makeNode("in", "input", "sql-ddl")],
      edges: [],
    });

    const result = compile(graph, "CREATE TABLE t (id INT);");

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error._tag).toBe("NoOutputNode");
    }
  });

  it("root node receives rawInput as primary", () => {
    const graph = makeGraph({
      nodes: [
        makeNode("in", "input", "sql-ddl"),
        makeNode("out", "output", "typescript"),
      ],
      edges: [{ source: createNodeId("in"), target: createNodeId("out") }],
    });

    const result = compile(
      graph,
      "CREATE TABLE custom_table (name VARCHAR(100));",
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.code).toContain("CustomTable");
    }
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
        { source: createNodeId("in"), target: createNodeId("opt") },
        { source: createNodeId("opt"), target: createNodeId("val") },
        { source: createNodeId("val"), target: createNodeId("out") },
      ],
    });

    const result = compile(graph, "CREATE TABLE items (id INT);");

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.stats.passes).toEqual([
        "input:sql-ddl",
        "process:optimize",
        "process:validate",
      ]);
    }
  });

  it("returns error on empty graph", () => {
    const graph = makeGraph({ nodes: [], edges: [] });

    const result = compile(graph, "");

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error._tag).toBe("NoOutputNode");
    }
  });

  it("is deterministic — same input always produces same output", () => {
    const graph = makeGraph({
      nodes: [
        makeNode("in", "input", "sql-ddl"),
        makeNode("out", "output", "typescript"),
      ],
      edges: [{ source: createNodeId("in"), target: createNodeId("out") }],
    });

    const input =
      "CREATE TABLE deterministic_test (id INT, name VARCHAR(100));";
    const result1 = compile(graph, input);
    const result2 = compile(graph, input);

    expect(result1).toEqual(result2);
  });
});
