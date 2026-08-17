"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { cn } from "@/lib/utils";

// ─── Data Types ───────────────────────────────────────────────────────────────

export type InputNodeData = {
  label: string;
  operation?: string;
};

export type ProcessNodeData = {
  label: string;
  operation?: string;
};

export type OutputNodeData = {
  label: string;
  operation?: string;
  filename?: string;
};

// ─── Options matching the compiler ───────────────────────────────────────────

const INPUT_OPERATIONS = [
  { value: "sql-ddl", label: "SQL DDL" },
  { value: "prisma", label: "Prisma Schema" },
  { value: "json-schema", label: "JSON Schema" },
  { value: "graphql", label: "GraphQL" },
  { value: "openapi", label: "OpenAPI" },
  { value: "typescript", label: "TypeScript" },
] as const;

const PROCESS_OPERATIONS = [
  { value: "validate", label: "Validate" },
  { value: "transform", label: "Transform" },
  { value: "optimize", label: "Optimize" },
  { value: "dedupe", label: "Deduplicate" },
  { value: "flatten", label: "Flatten" },
] as const;

const OUTPUT_OPERATIONS = [
  { value: "typescript", label: "TypeScript" },
  { value: "zod", label: "Zod Schemas" },
  { value: "rust", label: "Rust Structs" },
  { value: "go", label: "Go Structs" },
  { value: "python", label: "Python Dataclasses" },
  { value: "sql", label: "SQL DDL" },
  { value: "react-hooks", label: "React Hooks" },
  { value: "api-client", label: "API Client" },
  { value: "json", label: "JSON" },
] as const;

const OUTPUT_EXTENSIONS: Record<string, string> = {
  typescript: ".ts",
  zod: ".ts",
  rust: ".rs",
  go: ".go",
  python: ".py",
  sql: ".sql",
  "react-hooks": ".ts",
  "api-client": ".ts",
  json: ".json",
};

// ─── Shared Styles ────────────────────────────────────────────────────────────

const nodeBase =
  "w-[220px] rounded-xl border shadow-lg transition-all duration-200";
const nodeCard = "bg-card border-border";
const headerBase = "flex items-center gap-2 px-3 py-2 rounded-t-xl";
const bodyBase = "px-3 py-3";
const handleBase = "!w-3 !h-3 !border-2 !border-card";

// ─── Input Node ───────────────────────────────────────────────────────────────

export const InputNode = memo(({ data, selected }: NodeProps) => {
  const d = data as unknown as InputNodeData;
  const operation = d.operation ?? "sql-ddl";
  const opLabel =
    INPUT_OPERATIONS.find((o) => o.value === operation)?.label ?? operation;

  return (
    <div
      className={cn(
        nodeBase,
        nodeCard,
        selected && "ring-2 ring-primary ring-offset-2 ring-offset-background",
      )}
    >
      <div className="h-1 rounded-t-xl bg-primary" />

      <div className={cn(headerBase, "bg-primary/10 border-b border-border")}>
        <div className="flex h-5 w-5 items-center justify-center rounded bg-primary/20">
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="text-primary"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </div>
        <span className="text-xs font-semibold text-primary uppercase tracking-wider">
          Input
        </span>
      </div>

      <div className={bodyBase}>
        <label className="block text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wider">
          Label
        </label>
        <input
          type="text"
          defaultValue={d.label ?? "Input"}
          className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
          onKeyDown={(e) => e.stopPropagation()}
        />
        <label className="block text-[10px] font-medium text-muted-foreground mb-1.5 mt-2 uppercase tracking-wider">
          Source Format
        </label>
        <select
          defaultValue={operation}
          className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors appearance-none cursor-pointer"
          onKeyDown={(e) => e.stopPropagation()}
        >
          {INPUT_OPERATIONS.map((op) => (
            <option key={op.value} value={op.value}>
              {op.label}
            </option>
          ))}
        </select>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className={cn(handleBase, "!bg-primary !right-[-7px]")}
      />
    </div>
  );
});

InputNode.displayName = "InputNode";

// ─── Process Node ──────────────────────────────────────────────────────────────

export const ProcessNode = memo(({ data, selected }: NodeProps) => {
  const d = data as unknown as ProcessNodeData;
  const operation = d.operation ?? "transform";

  return (
    <div
      className={cn(
        nodeBase,
        nodeCard,
        selected && "ring-2 ring-accent ring-offset-2 ring-offset-background",
      )}
    >
      <div className="h-1 rounded-t-xl bg-accent" />

      <div className={cn(headerBase, "bg-accent/10 border-b border-border")}>
        <div className="flex h-5 w-5 items-center justify-center rounded bg-accent/20">
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="text-accent"
          >
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </div>
        <span className="text-xs font-semibold text-accent uppercase tracking-wider">
          Process
        </span>
      </div>

      <div className={bodyBase}>
        <label className="block text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wider">
          Label
        </label>
        <input
          type="text"
          defaultValue={d.label ?? "Process"}
          className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors"
          onKeyDown={(e) => e.stopPropagation()}
        />
        <label className="block text-[10px] font-medium text-muted-foreground mb-1.5 mt-2 uppercase tracking-wider">
          Operation
        </label>
        <select
          defaultValue={operation}
          className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors appearance-none cursor-pointer"
          onKeyDown={(e) => e.stopPropagation()}
        >
          {PROCESS_OPERATIONS.map((op) => (
            <option key={op.value} value={op.value}>
              {op.label}
            </option>
          ))}
        </select>
      </div>

      <Handle
        type="target"
        position={Position.Left}
        className={cn(handleBase, "!bg-accent !left-[-7px]")}
      />

      <Handle
        type="source"
        position={Position.Right}
        className={cn(handleBase, "!bg-accent !right-[-7px]")}
      />
    </div>
  );
});

ProcessNode.displayName = "ProcessNode";

// ─── Output Node ──────────────────────────────────────────────────────────────

export const OutputNode = memo(({ data, selected }: NodeProps) => {
  const d = data as unknown as OutputNodeData;
  const operation = d.operation ?? "typescript";
  const filename =
    d.filename ?? `output${OUTPUT_EXTENSIONS[operation] ?? ".ts"}`;

  return (
    <div
      className={cn(
        nodeBase,
        nodeCard,
        selected && "ring-2 ring-success ring-offset-2 ring-offset-background",
      )}
    >
      <div className="h-1 rounded-t-xl bg-success" />

      <div className={cn(headerBase, "bg-success/10 border-b border-border")}>
        <div className="flex h-5 w-5 items-center justify-center rounded bg-success/20">
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="text-success"
          >
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>
        <span className="text-xs font-semibold text-success uppercase tracking-wider">
          Output
        </span>
      </div>

      <div className={bodyBase}>
        <label className="block text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wider">
          Label
        </label>
        <input
          type="text"
          defaultValue={d.label ?? "Output"}
          className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-success focus:ring-1 focus:ring-success transition-colors"
          onKeyDown={(e) => e.stopPropagation()}
        />
        <label className="block text-[10px] font-medium text-muted-foreground mb-1.5 mt-2 uppercase tracking-wider">
          Output Format
        </label>
        <select
          defaultValue={operation}
          className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-success focus:ring-1 focus:ring-success transition-colors appearance-none cursor-pointer"
          onKeyDown={(e) => e.stopPropagation()}
        >
          {OUTPUT_OPERATIONS.map((op) => (
            <option key={op.value} value={op.value}>
              {op.label}
            </option>
          ))}
        </select>
        <label className="block text-[10px] font-medium text-muted-foreground mb-1.5 mt-2 uppercase tracking-wider">
          Filename
        </label>
        <input
          type="text"
          defaultValue={filename}
          className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-success focus:ring-1 focus:ring-success transition-colors font-mono"
          onKeyDown={(e) => e.stopPropagation()}
        />
      </div>

      <Handle
        type="target"
        position={Position.Left}
        className={cn(handleBase, "!bg-success !left-[-7px]")}
      />
    </div>
  );
});

OutputNode.displayName = "OutputNode";
