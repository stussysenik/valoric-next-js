// ─── Compiler Types ───────────────────────────────────────────────────────────
// A pipeline is a directed acyclic graph of compilation stages.
// Input → Process → Output. Each node transforms data and passes it forward.

import type {
  CompilerNode,
  CompilerGraph,
  CompilerEdge,
  NodeId,
  OutputFormat,
  ValidatedGraph,
  Result,
  DomainError,
} from "../../domain/types";

// Re-export domain types for backward compatibility
export type {
  CompilerNode,
  CompilerGraph,
  CompilerEdge,
  NodeId,
  OutputFormat,
  ValidatedGraph,
};

// ─── Compile Result (deterministic output) ────────────────────────────────────
// Same pipeline + same source = same CompileResult. Always.

export interface CompileResult {
  readonly code: string;
  readonly format: OutputFormat;
  readonly filename: string;
  readonly stats: {
    readonly nodeCount: number;
    readonly inputBytes: number;
    readonly outputLines: number;
    readonly passes: readonly string[];
  };
}

// ─── Compile Output (Result type for error handling) ─────────────────────────

export type CompileOutput = Result<CompileResult, DomainError>;

export interface CompileError {
  readonly nodeId?: NodeId;
  readonly message: string;
}

// ─── Intermediate Representation (IR) ─────────────────────────────────────────
// Discriminated union — each input format gets its own type-safe shape.
// No optional fields, no index signature, exhaustive narrowing.

export type ParsedInput =
  | { readonly kind: "sql-ddl"; readonly tables: readonly SqlTable[] }
  | {
      readonly kind: "prisma";
      readonly models: readonly PrismaModel[];
      readonly enums: readonly string[];
    }
  | { readonly kind: "graphql"; readonly types: readonly GraphqlType[] }
  | { readonly kind: "json-schema"; readonly schema: JsonSchema }
  | {
      readonly kind: "openapi";
      readonly paths: readonly OpenApiPath[];
      readonly schemas: readonly OpenApiSchema[];
    }
  | {
      readonly kind: "typescript";
      readonly interfaces: readonly TsInterface[];
      readonly types: readonly TsType[];
    }
  | {
      readonly kind: "component-spec";
      readonly name: string;
      readonly props: readonly ComponentProp[];
      readonly variant: string;
      readonly elements: readonly ComponentElement[];
    };

export interface SqlTable {
  readonly name: string;
  readonly columns: readonly SqlColumn[];
  readonly nameCased?: string;
}

export interface SqlColumn {
  readonly name: string;
  readonly type: string;
  readonly nullable: boolean;
  readonly isPrimary: boolean;
}

export interface PrismaModel {
  readonly name: string;
  readonly fields: readonly PrismaField[];
  readonly nameCased?: string;
}

export interface PrismaField {
  readonly name: string;
  readonly type: string;
  readonly nullable: boolean;
  readonly isArray: boolean;
  readonly isId: boolean;
}

export interface GraphqlType {
  readonly name: string;
  readonly kind: "object" | "enum";
  readonly fields: readonly GraphqlField[];
}

export interface GraphqlField {
  readonly name: string;
  readonly type: string;
  readonly required: boolean;
}

export interface JsonSchema {
  readonly title: string;
  readonly properties: readonly JsonProperty[];
  readonly required: readonly string[];
}

export interface JsonProperty {
  readonly name: string;
  readonly type: string;
  readonly items?: { readonly type: string };
  readonly isArray: boolean;
}

export interface OpenApiPath {
  readonly path: string;
  readonly methods: readonly OpenApiOperation[];
}

export interface OpenApiOperation {
  readonly method: string;
  readonly operationId: string;
}

export interface OpenApiSchema {
  readonly name: string;
  readonly definition: Record<string, unknown>;
}

export interface TsInterface {
  readonly name: string;
  readonly body: string;
}

export interface TsType {
  readonly name: string;
  readonly body: string;
}

export interface ComponentProp {
  readonly name: string;
  readonly type: string;
  readonly required: boolean;
  readonly default?: string;
}

export interface ComponentElement {
  readonly type: string;
  readonly content?: string;
  readonly className?: string;
  readonly src?: string;
  readonly alt?: string;
  readonly items?: string;
  readonly itemClass?: string;
  readonly condition?: string;
  readonly children?: readonly ComponentElement[];
}

// ─── IR after process stages ──────────────────────────────────────────────────

export type ProcessedIR =
  | {
      readonly kind: "sql-ddl";
      readonly tables: readonly SqlTable[];
      readonly warnings: readonly string[];
    }
  | {
      readonly kind: "prisma";
      readonly models: readonly PrismaModel[];
      readonly enums: readonly string[];
      readonly warnings: readonly string[];
    }
  | {
      readonly kind: "graphql";
      readonly types: readonly GraphqlType[];
      readonly warnings: readonly string[];
    }
  | {
      readonly kind: "json-schema";
      readonly schema: JsonSchema;
      readonly optimized: boolean;
      readonly warnings: readonly string[];
    }
  | {
      readonly kind: "openapi";
      readonly paths: readonly OpenApiPath[];
      readonly schemas: readonly OpenApiSchema[];
      readonly warnings: readonly string[];
    }
  | {
      readonly kind: "typescript";
      readonly interfaces: readonly TsInterface[];
      readonly types: readonly TsType[];
      readonly warnings: readonly string[];
    }
  | {
      readonly kind: "component-spec";
      readonly name: string;
      readonly props: readonly ComponentProp[];
      readonly variant: string;
      readonly elements: readonly ComponentElement[];
      readonly warnings: readonly string[];
    };
