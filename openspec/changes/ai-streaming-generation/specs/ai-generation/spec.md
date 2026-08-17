# Spec: AI Generation

## ADDED Requirements

### Requirement: LLM Provider Support

The system SHALL support multiple LLM providers (OpenAI, Anthropic) configurable via environment variables.

#### Scenario: Default provider from environment

- **WHEN** `LLM_PROVIDER=openai` is set in environment
- **THEN** the system uses OpenAI's GPT-4o model for generation

#### Scenario: Anthropic provider selection

- **WHEN** `LLM_PROVIDER=anthropic` is set
- **THEN** the system uses Anthropic's Claude model for generation

#### Scenario: Missing API key

- **WHEN** the selected provider's API key is not configured
- **THEN** the system returns a fallback response and the client uses regex generators

### Requirement: Streaming Generation

The system SHALL stream generated code token-by-token to the client with progressive rendering.

#### Scenario: Token streaming

- **WHEN** a user initiates code generation
- **THEN** tokens are streamed via SSE and rendered progressively in the output panel

#### Scenario: Stream completion

- **WHEN** the LLM finishes generating
- **THEN** the stream closes with a `finishReason` of `stop` and includes usage statistics

#### Scenario: Stream interruption

- **WHEN** the user cancels mid-generation
- **THEN** the stream closes, partial output is preserved, and a "Cancelled" indicator is shown

### Requirement: Schema Context Injection

The system SHALL construct a system prompt containing the input schema, target language, and generation rules.

#### Scenario: SQL to TypeScript

- **WHEN** input is SQL DDL and target is TypeScript
- **THEN** the system prompt includes SQL parsing rules and TypeScript interface conventions

#### Scenario: Prisma to Zod

- **WHEN** input is Prisma schema and target is Zod
- **THEN** the system prompt includes Prisma-to-Zod mapping rules and enum handling instructions

### Requirement: Fallback Generation

The system SHALL fall back to regex-based generators when the LLM is unavailable.

#### Scenario: No API key configured

- **WHEN** no LLM API key is present in environment
- **THEN** the API returns `{ fallback: true }` and the client uses regex generators with a "Fallback mode" badge

#### Scenario: LLM timeout

- **WHEN** the LLM request exceeds 30 seconds
- **THEN** the system falls back to regex generation and displays a timeout notification

### Requirement: Token Usage Tracking

The system SHALL track and display token usage and estimated cost per generation.

#### Scenario: Display usage after generation

- **WHEN** generation completes successfully
- **THEN** the UI shows input tokens, output tokens, and estimated cost in USD

#### Scenario: Persist usage to database

- **WHEN** a generation is completed by an authenticated user
- **THEN** usage data is saved to the `generations` table for analytics

### Requirement: Relationship Awareness

The system SHALL detect foreign key relationships and generate typed references.

#### Scenario: SQL with foreign keys

- **WHEN** input SQL contains `FOREIGN KEY` references
- **THEN** the generated output includes typed relationship fields with proper imports

#### Scenario: Prisma relations

- **WHEN** input Prisma schema contains `relation` fields
- **THEN** the generated output includes the related type references with correct cardinality
