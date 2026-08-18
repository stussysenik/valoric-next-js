import { describe, it, expect } from "vitest";
import { compile } from "../engine";
import { runInputStage } from "../stages/input";
import { runProcessStage } from "../stages/process";
import type { CompilerGraph } from "../types";

const componentGraph: CompilerGraph = {
  name: "Component Spec → React",
  nodes: [
    {
      id: "in-1",
      kind: "input",
      operation: "component-spec",
      config: { label: "Spec" },
    },
    {
      id: "proc-1",
      kind: "process",
      operation: "validate-component",
      config: { label: "Validate" },
    },
    {
      id: "proc-2",
      kind: "process",
      operation: "transform",
      config: { label: "Transform", convention: "pascalCase" },
    },
    {
      id: "out-1",
      kind: "output",
      operation: "react-component",
      config: { label: "Component", filename: "PricingCard.tsx" },
    },
  ],
  edges: [
    { source: "in-1", target: "proc-1" },
    { source: "proc-1", target: "proc-2" },
    { source: "proc-2", target: "out-1" },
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
    const node = {
      id: "in-1",
      kind: "input" as const,
      operation: "component-spec",
      config: {},
    };
    const result = runInputStage(node, validSpec);
    const parsed = JSON.parse(result);
    expect(parsed.type).toBe("component-spec");
    expect(parsed.name).toBe("PricingCard");
    expect(parsed.elements).toHaveLength(4);
  });

  it("throws on missing name", () => {
    const node = {
      id: "in-1",
      kind: "input" as const,
      operation: "component-spec",
      config: {},
    };
    const bad = JSON.stringify({ elements: [{ type: "div", content: "x" }] });
    expect(() => runInputStage(node, bad)).toThrow();
  });

  it("throws on empty elements", () => {
    const node = {
      id: "in-1",
      kind: "input" as const,
      operation: "component-spec",
      config: {},
    };
    const bad = JSON.stringify({ name: "Test", elements: [] });
    expect(() => runInputStage(node, bad)).toThrow();
  });

  it("throws on unknown element type", () => {
    const node = {
      id: "in-1",
      kind: "input" as const,
      operation: "component-spec",
      config: {},
    };
    const bad = JSON.stringify({
      name: "Test",
      elements: [{ type: "fancy-widget", content: "x" }],
    });
    expect(() => runInputStage(node, bad)).toThrow();
  });
});

describe("validate-component process stage", () => {
  it("passes validation for valid prop references", () => {
    const inputNode = {
      id: "in-1",
      kind: "input" as const,
      operation: "component-spec",
      config: {},
    };
    const ir = runInputStage(inputNode, validSpec);
    const procNode = {
      id: "proc-1",
      kind: "process" as const,
      operation: "validate-component",
      config: {},
    };
    const result = runProcessStage(procNode, ir);
    const parsed = JSON.parse(result);
    expect(parsed.validated).toBe(true);
    expect(parsed.warnings).toHaveLength(0);
  });

  it("warns on unknown prop reference", () => {
    const content = "{" + "{unknownProp}" + "}";
    const spec = JSON.stringify({
      name: "Test",
      props: [{ name: "title", type: "string" }],
      elements: [{ type: "h3", content: content }],
    });
    const inputNode = {
      id: "in-1",
      kind: "input" as const,
      operation: "component-spec",
      config: {},
    };
    const ir = runInputStage(inputNode, spec);
    const procNode = {
      id: "proc-1",
      kind: "process" as const,
      operation: "validate-component",
      config: {},
    };
    const result = runProcessStage(procNode, ir);
    const parsed = JSON.parse(result);
    expect(parsed.warnings.length).toBeGreaterThan(0);
  });

  it("warns when loop items prop is not an array", () => {
    const items = "{" + "{title}" + "}";
    const spec = JSON.stringify({
      name: "Test",
      props: [{ name: "title", type: "string" }],
      elements: [{ type: "ul", items: items }],
    });
    const inputNode = {
      id: "in-1",
      kind: "input" as const,
      operation: "component-spec",
      config: {},
    };
    const ir = runInputStage(inputNode, spec);
    const procNode = {
      id: "proc-1",
      kind: "process" as const,
      operation: "validate-component",
      config: {},
    };
    const result = runProcessStage(procNode, ir);
    const parsed = JSON.parse(result);
    expect(parsed.warnings.some((w: string) => w.includes("array"))).toBe(true);
  });
});

describe("react-component output stage", () => {
  it("generates valid TSX from a spec", () => {
    const result = compile(componentGraph, validSpec);
    expect(result.code).toContain("interface PricingCardProps");
    expect(result.code).toContain("export function PricingCard");
    expect(result.code).toContain("title: string;");
    expect(result.code).toContain("highlighted?: boolean;");
    expect(result.code).toContain("{title}");
    expect(result.code).toContain("{price}");
    expect(result.code).toContain("{features.map((item, i) =>");
    expect(result.filename).toBe("PricingCard.tsx");
    expect(result.format).toBe("typescript");
  });

  it("generates cn() import", () => {
    const result = compile(componentGraph, validSpec);
    expect(result.code).toContain('import { cn } from "@/lib/utils"');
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
    expect(result.code).toContain("<img");
    expect(result.code).toContain("src={src}");
    expect(result.code).toContain("alt={alt}");
    expect(result.code).toContain("/>");
  });
});

describe("full pipeline integration", () => {
  it("produces output with correct stats", () => {
    const result = compile(componentGraph, validSpec);
    expect(result.stats.nodeCount).toBe(4);
    expect(result.stats.passes).toContain("input:component-spec");
    expect(result.stats.passes).toContain("process:validate-component");
    expect(result.stats.outputLines).toBeGreaterThan(10);
  });
});
