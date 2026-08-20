# Spec: AI Generation

> LLM-powered code generation for unstructured input (natural language prompts) and as an enhancement path for structured input. Streams token-by-token, falls back to regex generators when the LLM is unavailable, and tracks token usage/cost per generation.

## ADDED Requirements

### Requirement: Multi-Provider LLM Support

SHALL the system support multiple LLM providers (Cerebras, OpenAI, Anthropic) configurable via environment variables. The default provider SHALL be selectable via `LLM_PROVIDER`. API keys are never exposed to the client — all LLM calls go through a server route.

#### Scenario: Default provider from environment

- **WHEN** `LLM_PROVIDER=cerebras` is set in environment
- **THEN** the system uses Cerebras for generation

#### Scenario: OpenAI provider selection

- **WHEN** `LLM_PROVIDER=openai` is set
- **THEN** the system uses OpenAI's GPT-4o model for generation

#### Scenario: Anthropic provider selection

- **WHEN** `LLM_PROVIDER=anthropic` is set
- **THEN** the system uses Anthropic's Claude model for generation

#### Scenario: API key never reaches the client

- **WHEN** the browser inspects network requests and bundled JS
- **THEN** no `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, or Cerebras key is present

#### Scenario: Missing API key triggers fallback

- **WHEN** the selected provider's API key is not configured
- **THEN** the system returns a fallback response and the client uses regex generators with a "Fallback mode" badge

---

### Requirement: Streaming Generation

SHALL the system stream generated code token-by-token to the client via Server-Sent Events (SSE). Partial results SHALL be rendered progressively in the output panel.

#### Scenario: Token streaming

- **WHEN** a user initiates code generation
- **THEN** tokens are streamed via SSE and rendered progressively in the output panel (visible token-by-token)

#### Scenario: Stream completion

- **WHEN** the LLM finishes generating
- **THEN** the stream closes with a `finishReason` of `stop` and includes usage statistics

#### Scenario: Stream interruption preserves partial output

- **WHEN** the user cancels mid-generation
- **THEN** the stream closes, partial output is preserved in the panel, and a "Cancelled" indicator is shown

#### Scenario: Generation timeout enforces a limit

- **WHEN** the LLM request exceeds 30 seconds
- **THEN** the stream terminates, the partial result is preserved, and a timeout error message is shown

---

### Requirement: Schema Context Injection

SHALL the system construct a system prompt that includes: the input schema/source, target language, desired output format, and relevant type mapping rules. The user message SHALL contain the specific generation request.

#### Scenario: SQL to TypeScript prompt

- **WHEN** input is SQL DDL and target is TypeScript
- **THEN** the system prompt includes SQL parsing rules and TypeScript interface conventions

#### Scenario: Prisma to Zod prompt

- **WHEN** input is Prisma schema and target is Zod
- **THEN** the system prompt includes Prisma-to-Zod mapping rules and enum handling instructions

#### Scenario: Prompt includes target framework conventions

- **WHEN** the user selects a target framework (Next.js, Remix, etc.)
- **THEN** the system prompt includes framework-idiomatic output conventions

---

### Requirement: Relationship and Enum Awareness

SHALL the system detect foreign key relationships, enums, unions, and nested structures in the input schema and generate idiomatic typed output.

#### Scenario: SQL foreign keys become typed references

- **WHEN** input SQL contains `FOREIGN KEY` references
- **THEN** the generated output includes typed relationship fields with proper imports (e.g., `user_id: number` → `user: User`)

#### Scenario: Prisma relations become typed references

- **WHEN** input Prisma schema contains `relation` fields
- **THEN** the generated output includes the related type references with correct cardinality

#### Scenario: Enums generate correct idiom

- **WHEN** input contains an enum type
- **THEN** the output uses the target language's idiom (TypeScript `enum` vs `union` vs `const`, Zod `z.enum`, etc.)

#### Scenario: Multi-table schemas generate cross-references

- **WHEN** input has 5+ tables/models
- **THEN** all related types are generated with proper cross-references and import statements

---

### Requirement: Structured Output for Schematic Targets

SHALL the system use structured output (JSON mode or tool use) when the target requires it (Zod schemas, API clients), and free-form generation otherwise.

#### Scenario: Zod target uses structured output

- **WHEN** the target is Zod
- **THEN** the generation request enforces a JSON schema so the output is directly parseable as a Zod schema

#### Scenario: Free-form target uses text generation

- **WHEN** the target is a natural-language-described component with no strict schema
- **THEN** the system uses free-form generation

---

### Requirement: Fallback to Regex Generators

SHALL the system fall back to the existing pure regex-based generators when the LLM is unavailable (no API key, rate limit, timeout). The UI SHALL indicate fallback mode.

#### Scenario: No API key configured

- **WHEN** no LLM API key is present in environment
- **THEN** the API returns `{ fallback: true }` and the client uses regex generators with a "Fallback mode" badge

#### Scenario: LLM timeout

- **WHEN** the LLM request exceeds 30 seconds
- **THEN** the system falls back to regex generation and displays a timeout notification

#### Scenario: Rate limit triggers fallback

- **WHEN** the LLM returns a 429 rate-limit response
- **THEN** the system falls back to regex generation and surfaces a "rate limited, using fallback" notice

---

### Requirement: Token Usage Tracking and Cost Estimation

SHALL the system track and display token usage (input tokens, output tokens, estimated cost in USD) for each generation. Usage data SHALL be persisted to the database for authenticated users.

#### Scenario: Display usage after generation

- **WHEN** generation completes successfully
- **THEN** the UI shows input tokens, output tokens, and estimated cost in USD

#### Scenario: Persist usage to database

- **WHEN** a generation is completed by an authenticated user
- **THEN** usage data is saved (linked to the user and generation record) for analytics

#### Scenario: Cost estimate is shown before generation (Pro)

- **WHEN** a Pro user initiates a generation
- **THEN** the UI shows an estimated cost based on input token count before confirming

---

### Requirement: Credit Deduction on Generation

SHALL each AI generation consume credits from the user's balance. The generation SHALL be rejected if the user has insufficient credits.

#### Scenario: Sufficient credits allow generation

- **WHEN** a user with 100 credits initiates a generation costing 1 credit
- **THEN** the generation proceeds and the balance becomes 99

#### Scenario: Insufficient credits block generation

- **WHEN** a user with 0 credits initiates a generation
- **THEN** the generation is rejected with an "insufficient credits" message and an upgrade prompt

#### Scenario: Complex generation costs more

- **WHEN** a generation is flagged as complex (full-stack output)
- **THEN** it deducts 5 credits instead of 1 (per SPEC.md §7.3)

#### Scenario: Failed generation refunds credit

- **WHEN** a generation fails after credit deduction (LLM error, not validation)
- **THEN** the deducted credit is refunded to the user's balance

---

### Requirement: Output Validation and Retry

SHALL generated output be validated against the expected format. If validation fails, the system SHALL retry with error feedback (up to 3 attempts).

#### Scenario: Valid output is accepted

- **WHEN** the LLM produces syntactically valid, lint-passing code
- **THEN** the output is accepted and presented to the user

#### Scenario: Invalid output triggers retry

- **WHEN** the LLM produces output that fails validation
- **THEN** the system resubmits with the error feedback, up to 3 total attempts

#### Scenario: All retries exhausted surfaces error

- **WHEN** 3 consecutive generation attempts fail validation
- **THEN** the system surfaces a generation failure error with the last output and a "Try again" action
