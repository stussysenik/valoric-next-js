// ─── Domain Types ─────────────────────────────────────────────────────────────
// Ubiquitous language from CONTEXT.md, encoded in types.
// Every entity, every invariant, every state machine — made illegal states unrepresentable.

// ─── Branded ID Types ─────────────────────────────────────────────────────────
// Prevent accidental substitution: a ProjectId is not a UserId is not a BuildId.

export interface ProjectIdBrand {
  readonly __brand: "ProjectId";
}
export type ProjectId = string & ProjectIdBrand;
export const createProjectId = (id: string): ProjectId =>
  id as unknown as ProjectId;

export interface SourceIdBrand {
  readonly __brand: "SourceId";
}
export type SourceId = string & SourceIdBrand;
export const createSourceId = (id: string): SourceId =>
  id as unknown as SourceId;

export interface BuildIdBrand {
  readonly __brand: "BuildId";
}
export type BuildId = string & BuildIdBrand;
export const createBuildId = (id: string): BuildId => id as unknown as BuildId;

export interface PipelineIdBrand {
  readonly __brand: "PipelineId";
}
export type PipelineId = string & PipelineIdBrand;
export const createPipelineId = (id: string): PipelineId =>
  id as unknown as PipelineId;

export interface GenerationIdBrand {
  readonly __brand: "GenerationId";
}
export type GenerationId = string & GenerationIdBrand;
export const createGenerationId = (id: string): GenerationId =>
  id as unknown as GenerationId;

export interface UserIdBrand {
  readonly __brand: "UserId";
}
export type UserId = string & UserIdBrand;
export const createUserId = (id: string): UserId => id as unknown as UserId;

export interface OrganizationIdBrand {
  readonly __brand: "OrganizationId";
}
export type OrganizationId = string & OrganizationIdBrand;
export const createOrganizationId = (id: string): OrganizationId =>
  id as unknown as OrganizationId;

export interface ProductIdBrand {
  readonly __brand: "ProductId";
}
export type ProductId = string & ProductIdBrand;
export const createProductId = (id: string): ProductId =>
  id as unknown as ProductId;

export interface LicenseIdBrand {
  readonly __brand: "LicenseId";
}
export type LicenseId = string & LicenseIdBrand;
export const createLicenseId = (id: string): LicenseId =>
  id as unknown as LicenseId;

export interface PurchaseIdBrand {
  readonly __brand: "PurchaseId";
}
export type PurchaseId = string & PurchaseIdBrand;
export const createPurchaseId = (id: string): PurchaseId =>
  id as unknown as PurchaseId;

// ─── Project ──────────────────────────────────────────────────────────────────
// States: draft → active → archived
// A Project is either personal (Workspace) or organizational, never both.

export interface DraftProject {
  readonly status: "draft";
  readonly id: ProjectId;
  readonly name: string;
  readonly description: string;
  readonly ownerId: UserId;
  readonly organizationId: OrganizationId | null; // null = personal workspace
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ActiveProject {
  readonly status: "active";
  readonly id: ProjectId;
  readonly name: string;
  readonly description: string;
  readonly ownerId: UserId;
  readonly organizationId: OrganizationId | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ArchivedProject {
  readonly status: "archived";
  readonly id: ProjectId;
  readonly name: string;
  readonly description: string;
  readonly ownerId: UserId;
  readonly organizationId: OrganizationId | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export type Project = DraftProject | ActiveProject | ArchivedProject;

// ─── Source ───────────────────────────────────────────────────────────────────
// A Source belongs to exactly one Project.
// Types: sql-ddl, prisma, json-schema, openapi, graphql, typescript, text-prompt

export type SourceType =
  | "sql-ddl"
  | "prisma"
  | "json-schema"
  | "openapi"
  | "graphql"
  | "typescript"
  | "text-prompt"
  | "component-spec";

export interface Source {
  readonly id: SourceId;
  readonly projectId: ProjectId; // branded — can't pass a UserId
  readonly type: SourceType;
  readonly name: string;
  readonly content: string; // raw text
  readonly createdAt: string;
}

// ─── Pipeline (aka "Kernel") ──────────────────────────────────────────────────
// States: draft → published → deprecated
// A Pipeline is shared across all users (published) or private to one Project (draft).

export interface DraftPipeline {
  readonly status: "draft";
  readonly id: PipelineId;
  readonly name: string;
  readonly description: string;
  readonly category: PipelineCategory;
  readonly graph: ValidatedGraph;
  readonly createdBy: UserId;
  readonly createdAt: string;
  readonly updatedAt: string;
  // Drafts have no pricing — pricing is set on publish
}

export interface PublishedPipeline {
  readonly status: "published";
  readonly id: PipelineId;
  readonly name: string;
  readonly description: string;
  readonly category: PipelineCategory;
  readonly graph: ValidatedGraph;
  readonly createdBy: UserId;
  readonly pricing: PipelinePricing;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface DeprecatedPipeline {
  readonly status: "deprecated";
  readonly id: PipelineId;
  readonly name: string;
  readonly description: string;
  readonly category: PipelineCategory;
  readonly graph: ValidatedGraph;
  readonly createdBy: UserId;
  readonly pricing: PipelinePricing;
  readonly deprecatedAt: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export type Pipeline = DraftPipeline | PublishedPipeline | DeprecatedPipeline;

export type PipelineCategory = "schema" | "api" | "database" | "types";

export type PipelinePricing =
  | { readonly kind: "free" }
  | { readonly kind: "paid"; readonly priceCents: number };

// ─── Node (within a Pipeline graph) ──────────────────────────────────────────
// Three kinds: Input, Process, Output — discriminated union.

export type CompilerNode =
  | {
      readonly kind: "input";
      readonly id: NodeId;
      readonly operation: InputOperation;
      readonly config: InputConfig;
    }
  | {
      readonly kind: "process";
      readonly id: NodeId;
      readonly operation: ProcessOperation;
      readonly config: ProcessConfig;
    }
  | {
      readonly kind: "output";
      readonly id: NodeId;
      readonly operation: OutputOperation;
      readonly config: OutputConfig;
    };

export type InputOperation =
  | "sql-ddl"
  | "prisma"
  | "json-schema"
  | "openapi"
  | "graphql"
  | "typescript"
  | "component-spec";

export type ProcessOperation =
  | "validate"
  | "transform"
  | "optimize"
  | "dedupe"
  | "flatten"
  | "validate-component";

export type OutputOperation =
  | "typescript"
  | "zod"
  | "sql"
  | "react-hooks"
  | "api-client"
  | "rust"
  | "go"
  | "python"
  | "json"
  | "react-component";

export interface InputConfig {
  readonly label: string;
}

export interface ProcessConfig {
  readonly label: string;
  readonly convention?: "pascalCase" | "camelCase" | "snake_case";
}

export interface OutputConfig {
  readonly label: string;
  readonly filename: string;
}

// ─── NodeId (branded) ─────────────────────────────────────────────────────────

interface NodeIdBrand {
  readonly __brand: "NodeId";
}
export type NodeId = string & NodeIdBrand;
export const createNodeId = (id: string): NodeId => id as NodeId;

// ─── Compiler Graph ───────────────────────────────────────────────────────────

export interface CompilerEdge {
  readonly source: NodeId;
  readonly target: NodeId;
}

export interface CompilerGraph {
  readonly name: string;
  readonly nodes: readonly CompilerNode[];
  readonly edges: readonly CompilerEdge[];
}

// Validated graph — guaranteed DAG with at least one output node
interface ValidatedGraphBrand {
  readonly __brand: "ValidatedGraph";
}
export type ValidatedGraph = CompilerGraph & ValidatedGraphBrand;
export const createValidatedGraph = (graph: CompilerGraph): ValidatedGraph =>
  graph as ValidatedGraph;

// ─── Build (immutable output artifact) ────────────────────────────────────────
// Invariant: A Build is immutable. Never updated, only created.

export interface Build {
  readonly id: BuildId;
  readonly projectId: ProjectId;
  readonly pipelineId: PipelineId;
  readonly sourceId: SourceId;
  readonly code: string;
  readonly format: OutputFormat;
  readonly filename: string;
  readonly stats: Readonly<BuildStats>;
  readonly createdAt: string;
}

export interface BuildStats {
  readonly nodeCount: number;
  readonly inputBytes: number;
  readonly outputLines: number;
  readonly passes: readonly string[];
}

export type OutputFormat =
  | "typescript"
  | "javascript"
  | "sql"
  | "rust"
  | "go"
  | "python"
  | "json"
  | "text";

// ─── Generation (AI-powered) ──────────────────────────────────────────────────
// Unlike a deterministic Build, a Generation uses an LLM (Cerebras) and is non-deterministic.

export interface Generation {
  readonly id: GenerationId;
  readonly projectId: ProjectId;
  readonly prompt: string;
  readonly model: string;
  readonly tokensUsed: number;
  readonly buildId: BuildId | null; // null if generation failed
  readonly createdAt: string;
}

// ─── Product (sellable in Store) ──────────────────────────────────────────────

export type Product =
  | {
      readonly kind: "pipeline";
      readonly id: ProductId;
      readonly pipelineId: PipelineId;
    }
  | { readonly kind: "template"; readonly id: ProductId; readonly name: string }
  | {
      readonly kind: "credit-pack";
      readonly id: ProductId;
      readonly credits: number;
      readonly priceCents: number;
    };

// ─── Purchase ─────────────────────────────────────────────────────────────────

export interface Purchase {
  readonly id: PurchaseId;
  readonly userId: UserId;
  readonly productId: ProductId;
  readonly amountCents: number;
  readonly currency: string;
  readonly stripePaymentId: string;
  readonly createdAt: string;
}

// ─── Subscription ────────────────────────────────────────────────────────────
// The sole commerce model. Pro unlocks unlimited builds and all kernels.
// The Free Tier is a build-count gate, not a separate subscription.

export type SubscriptionStatus = "free" | "pro";

export interface Subscription {
  readonly id: string;
  readonly userId: UserId;
  readonly status: SubscriptionStatus;
  readonly stripePaymentId: string | null; // null = free / no purchase yet
  readonly createdAt: string;
}

export const FREE_LIMIT = 5;

export const canBuild = (
  subscription: Subscription,
  buildCount: number,
): boolean => subscription.status === "pro" || buildCount < FREE_LIMIT;

// ─── Auth Error ──────────────────────────────────────────────────────────────
// Discriminated union — narrow on `error._tag`.

export type AuthError =
  | { readonly _tag: "InvalidCredentials"; readonly message: string }
  | { readonly _tag: "SessionExpired"; readonly message: string }
  | { readonly _tag: "OAuthDenied"; readonly message: string }
  | { readonly _tag: "UserNotFound"; readonly message: string };

// ─── License ──────────────────────────────────────────────────────────────────
// Invariant: A License is valid if validUntil is null OR validUntil > now.

export interface License {
  readonly id: LicenseId;
  readonly userId: UserId;
  readonly productId: ProductId;
  readonly purchaseId: PurchaseId;
  readonly validFrom: string;
  readonly validUntil: string | null; // null = perpetual
}

export const isLicenseValid = (
  license: License,
  now: Date = new Date(),
): boolean => {
  if (license.validUntil === null) return true;
  return new Date(license.validUntil) > now;
};

// ─── User ─────────────────────────────────────────────────────────────────────

export interface User {
  readonly id: UserId;
  readonly email: string;
  readonly name: string;
  readonly avatarUrl: string | null;
  readonly createdAt: string;
}

// ─── Organization ─────────────────────────────────────────────────────────────

export interface Organization {
  readonly id: OrganizationId;
  readonly name: string;
  readonly slug: string;
  readonly ownerId: UserId;
  readonly plan: OrganizationPlan;
  readonly createdAt: string;
}

export type OrganizationPlan = "free" | "team" | "agency" | "enterprise";

// ─── Membership ───────────────────────────────────────────────────────────────

export type MembershipRole = "owner" | "admin" | "member" | "viewer";

export interface Membership {
  readonly userId: UserId;
  readonly organizationId: OrganizationId;
  readonly role: MembershipRole;
  readonly joinedAt: string;
}

// ─── Result Type for Error Handling ───────────────────────────────────────────

export type Result<T, E = DomainError> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });

// ─── Domain Errors ────────────────────────────────────────────────────────────

export type DomainError =
  | { readonly _tag: "CycleDetected"; readonly message: string }
  | { readonly _tag: "NoOutputNode"; readonly message: string }
  | {
      readonly _tag: "UnknownNodeKind";
      readonly nodeId?: NodeId;
      readonly message: string;
    }
  | {
      readonly _tag: "ParseError";
      readonly stage: string;
      readonly message: string;
    }
  | { readonly _tag: "InvalidGraph"; readonly message: string }
  | { readonly _tag: "ValidationFailed"; readonly warnings: readonly string[] };

// ─── Pipeline State Transitions ───────────────────────────────────────────────
// Encode valid transitions as functions. Invalid transitions are type errors.

export const activateProject = (project: DraftProject): ActiveProject => ({
  ...project,
  status: "active",
  updatedAt: new Date().toISOString(),
});

export const archiveProject = (project: ActiveProject): ArchivedProject => ({
  ...project,
  status: "archived",
  updatedAt: new Date().toISOString(),
});

export const publishPipeline = (
  pipeline: DraftPipeline,
  pricing: PipelinePricing,
): PublishedPipeline => ({
  ...pipeline,
  status: "published",
  pricing,
  updatedAt: new Date().toISOString(),
});

export const deprecatePipeline = (
  pipeline: PublishedPipeline,
): DeprecatedPipeline => ({
  ...pipeline,
  status: "deprecated",
  deprecatedAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});
