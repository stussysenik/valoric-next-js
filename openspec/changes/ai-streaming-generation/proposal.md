# Proposal: AI Streaming Generation

## Why

The current compiler uses regex-based parsers and string concatenation generators. This approach fundamentally cannot handle complex schemas (unions, generics, nested objects, relationships) and produces brittle output that breaks on edge cases. World-class code generation tools (v0, Bolt, Lovable) use LLMs to produce idiomatic, context-aware code. Valoric needs the same capability to be competitive.

## What Changes

- Add Vercel AI SDK (`ai` package) with OpenAI/Anthropic provider support
- Replace string-concatenation generators with LLM-powered generation that streams token-by-token
- Add a system prompt engineering layer that injects schema context, target language idioms, and best practices
- Implement streaming UI with partial result rendering (see tokens as they generate)
- Add fallback to regex generators when LLM is unavailable (graceful degradation)
- Add token usage tracking and cost estimation per generation
- Support for relationship-aware generation (foreign keys → typed references)
- Add enum, union, generic, and nested object support in all generators

**BREAKING**: The `compile()` function signature changes from synchronous to async (returns `Promise<CompileResult>`)

## Capabilities

### New Capabilities

- `ai-generation` — LLM-powered code generation with streaming, context-aware prompts, and multi-provider support
- `generation-ui` — Streaming output UI with partial rendering, token display, and cost tracking

### Modified Capabilities

- `compiler-engine` — Engine must support async node execution and streaming callbacks

## Impact

- **Dependencies**: Add `@ai-sdk/openai`, `@ai-sdk/anthropic`, `ai`, `zod` (for structured output)
- **API Routes**: New `/api/generate` route for server-side LLM calls (API keys never exposed to client)
- **Environment**: Requires `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` in env
- **Cost**: LLM API usage per generation (~$0.01-$0.05 per schema)
- **Performance**: Generation time increases from <10ms to 1-5s (acceptable for UX with streaming)
- **Components**: Output panel, toolbar, and result display all need streaming-aware updates
