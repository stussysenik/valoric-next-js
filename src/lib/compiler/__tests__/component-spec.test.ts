import { describe, it, expect } from "vitest";
import { compile } from "../engine";
import { runInputStage as _runInputStage } from "../stages/input";
import { runProcessStage as _runProcessStage } from "../stages/process";
import type { CompilerGraph, CompilerNode } from "../types";
import { createNodeId } from "../../../domain/types";
import { runEffect } from "./runEffect";

const runInputStage = (node: CompilerNode, rawInput: string) =>
  runEffect(_runInputStage(node, rawInput));
const runProcessStage = (
  node: CompilerNode,
  ir: import("../types").ParsedInput,
) => runEffect(_runProcessStage(node, ir));

// Helper to create test nodes with proper typing
function inputNode(id: string, operation: string): CompilerNode {
  return {
    id: createNodeId(id),
    kind: "input",
    operation,
    config: { label: "test" },
  } as unknown as CompilerNode;
}

function procNode(id: string, operation: string): CompilerNode {
  return {
    id: createNodeId(id),
    kind: "process",
    operation,
    config: { label: "test" },
  } as unknown as CompilerNode;
}

const componentGraph: CompilerGraph = {
  name: "Component Spec → React",
  nodes: [
    {
      id: createNodeId("in-1"),
      kind: "input",
      operation: "component-spec",
      config: { label: "Spec" },
    } as unknown as CompilerNode,
    {
      id: createNodeId("proc-1"),
      kind: "process",
      operation: "validate-component",
      config: { label: "Validate" },
    } as unknown as CompilerNode,
    {
      id: createNodeId("proc-2"),
      kind: "process",
      operation: "transform",
      config: { label: "Transform", convention: "pascalCase" },
    } as unknown as CompilerNode,
    {
      id: createNodeId("out-1"),
      kind: "output",
      operation: "react-component",
      config: { label: "Component", filename: "PricingCard.tsx" },
    } as unknown as CompilerNode,
  ],
  edges: [
    { source: createNodeId("in-1"), target: createNodeId("proc-1") },
    { source: createNodeId("proc-1"), target: createNodeId("proc-2") },
    { source: createNodeId("proc-2"), target: createNodeId("out-1") },
  ],
};

const validSpec = JSON.stringify({
  name: "PricingCard",
  props: [
    { name: "title", type: "string", required: true },
    { name: "price", type: "string", required: true },
    { name: "features", type: "string[]", required: true },
    { name: "highlighted", type: "boolean", required: false, default: "false" },
  ],
  elements: [
    { type: "h3", content: "{{title}}", class: "text-xl font-bold" },
    { type: "p", content: "{{price}}", class: "text-3xl" },
    {
      type: "ul",
      items: "{{features}}",
      itemClass: "text-sm",
      class: "space-y-3",
    },
    { type: "button", content: "Get Started", class: "w-full" },
  ],
});

describe("component-spec input stage", () => {
  it("parses a valid spec into IR", () => {
    const result = runInputStage(
      inputNode("in-1", "component-spec"),
      validSpec,
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.kind).toBe("component-spec");
      if (result.value.kind === "component-spec") {
        expect(result.value.name).toBe("PricingCard");
        expect(result.value.elements).toHaveLength(4);
      }
    }
  });

  it("returns error on missing name", () => {
    const bad = JSON.stringify({ elements: [{ type: "div", content: "x" }] });
    const result = runInputStage(inputNode("in-1", "component-spec"), bad);
    expect(result.ok).toBe(false);
  });

  it("returns error on empty elements", () => {
    const bad = JSON.stringify({ name: "Test", elements: [] });
    const result = runInputStage(inputNode("in-1", "component-spec"), bad);
    expect(result.ok).toBe(false);
  });

  it("returns error on unknown element type", () => {
    const bad = JSON.stringify({
      name: "Test",
      elements: [{ type: "fancy-widget", content: "x" }],
    });
    const result = runInputStage(inputNode("in-1", "component-spec"), bad);
    expect(result.ok).toBe(false);
  });
});

describe("validate-component process stage", () => {
  it("passes validation for valid prop references", () => {
    const inputResult = runInputStage(
      inputNode("in-1", "component-spec"),
      validSpec,
    );
    expect(inputResult.ok).toBe(true);
    if (!inputResult.ok) return;

    const result = runProcessStage(
      procNode("proc-1", "validate-component"),
      inputResult.value,
    );
    expect(result.ok).toBe(true);
    if (result.ok && result.value.kind === "component-spec") {
      expect(result.value.warnings).toHaveLength(0);
    }
  });

  it("warns on unknown prop reference", () => {
    const spec = JSON.stringify({
      name: "Test",
      props: [{ name: "title", type: "string" }],
      elements: [{ type: "h3", content: "{{unknownProp}}" }],
    });
    const inputResult = runInputStage(
      inputNode("in-1", "component-spec"),
      spec,
    );
    expect(inputResult.ok).toBe(true);
    if (!inputResult.ok) return;

    const result = runProcessStage(
      procNode("proc-1", "validate-component"),
      inputResult.value,
    );
    expect(result.ok).toBe(true);
    if (result.ok && result.value.kind === "component-spec") {
      expect(result.value.warnings.length).toBeGreaterThan(0);
    }
  });

  it("warns when loop items prop is not an array", () => {
    const spec = JSON.stringify({
      name: "Test",
      props: [{ name: "title", type: "string" }],
      elements: [{ type: "ul", items: "{{title}}" }],
    });
    const inputResult = runInputStage(
      inputNode("in-1", "component-spec"),
      spec,
    );
    expect(inputResult.ok).toBe(true);
    if (!inputResult.ok) return;

    const result = runProcessStage(
      procNode("proc-1", "validate-component"),
      inputResult.value,
    );
    expect(result.ok).toBe(true);
    if (result.ok && result.value.kind === "component-spec") {
      expect(
        result.value.warnings.some((w: string) => w.includes("array")),
      ).toBe(true);
    }
  });
});

describe("react-component output stage", () => {
  it("generates valid TSX from a spec", () => {
    const result = compile(componentGraph, validSpec);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.code).toContain("interface PricingCardProps");
    expect(result.value.code).toContain("export function PricingCard");
    expect(result.value.code).toContain("title: string;");
    expect(result.value.code).toContain("highlighted?: boolean;");
    expect(result.value.code).toContain("{title}");
    expect(result.value.code).toContain("{price}");
    expect(result.value.code).toContain("{features.map((item, i) =>");
    expect(result.value.filename).toBe("PricingCard.tsx");
    expect(result.value.format).toBe("typescript");
  });

  it("generates cn() import", () => {
    const result = compile(componentGraph, validSpec);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.code).toContain('import { cn } from "@/lib/utils"');
  });

  it("handles void elements (img, input)", () => {
    const spec = JSON.stringify({
      name: "Avatar",
      props: [
        { name: "src", type: "string", required: true },
        { name: "alt", type: "string", required: true },
      ],
      elements: [
        { type: "img", src: "{{src}}", alt: "{{alt}}", class: "rounded-full" },
      ],
    });
    const result = compile(componentGraph, spec);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.code).toContain("<img");
    expect(result.value.code).toContain("src={src}");
    expect(result.value.code).toContain("alt={alt}");
    expect(result.value.code).toContain("/>");
  });
});

describe("full pipeline integration", () => {
  it("produces output with correct stats", () => {
    const result = compile(componentGraph, validSpec);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.stats.nodeCount).toBe(4);
    expect(result.value.stats.passes).toContain("input:component-spec");
    expect(result.value.stats.passes).toContain("process:validate-component");
    expect(result.value.stats.outputLines).toBeGreaterThan(10);
  });
});
