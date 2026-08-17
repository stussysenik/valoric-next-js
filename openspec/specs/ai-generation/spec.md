# Spec: AI Generation

## Requirements

### FR1: LLM Provider Support

The system SHALL support multiple LLM providers (OpenAI, Anthropic) configurable via environment variables. The default provider SHALL be selectable via `LLM_PROVIDER` env var.

### FR2: Streaming Generation

The system SHALL stream generated code token-by-token to the client. Partial results SHALL be rendered progressively in the output panel.

### FR3: Schema Context Injection

The system SHALL construct a system prompt that includes: the input schema, target language, desired output format, and relevant type mapping rules. The user message SHALL contain the specific generation request.

### FR4: Structured Output

The system SHALL use structured output (JSON mode or tool use) when the target language requires it (e.g., Zod schemas, API clients). Free-form generation SHALL be used for languages where structure is less critical.

### FR5: Fallback Generation

If the LLM is unavailable (no API key, rate limit, timeout), the system SHALL fall back to the existing regex-based generators with a UI indicator showing "Fallback mode."

### FR6: Token Usage Tracking

The system SHALL track and display token usage (input tokens, output tokens, estimated cost) for each generation. Usage data SHALL be persisted to the database for analytics.

### FR7: Relationship Awareness

The system SHALL detect foreign key relationships in SQL/Prisma schemas and generate appropriate typed references in the output language (e.g., `user_id: number` → `user: User` with proper imports).

### FR8: Multi-Table Support

The system SHALL handle schemas with multiple tables/models and generate all related types with proper cross-references and import statements.

### FR9: Enum & Union Support

The system SHALL correctly generate enum types, union types, and const assertions based on the target language's idioms (e.g., TypeScript `enum` vs `union` vs `const`).

### FR10: Generation Timeout

The system SHALL enforce a 30-second timeout per generation request. If exceeded, the system SHALL return a partial result with a timeout error message.

## Acceptance Criteria

- [ ] Generate TypeScript interfaces from a 5-table SQL schema with relationships
- [ ] Generate Zod schemas from Prisma model with enums
- [ ] Stream output renders progressively (visible token-by-token)
- [ ] Fallback mode activates when API key is missing
- [ ] Token count and cost display after each generation
- [ ] Timeout after 30s with partial result preserved
- [ ] Multi-table SQL generates all types with cross-references
