# Design: AI Streaming Generation

## Architecture

```
Client (Browser)                    Server (Next.js API Route)
┌─────────────────────┐             ┌──────────────────────────────┐
│ Editor Page         │             │ /api/generate/route.ts       │
│ ├─ Schema Input     │──fetch─────→│ ├─ Validate input            │
│ ├─ Language Select  │  (SSE)      │ ├─ Build system prompt       │
│ ├─ Generate Button  │             │ ├─ Call Vercel AI SDK        │
│ └─ Output Panel     │←─stream────│ │   └─ streamText()           │
│     └─ partial text │             │ ├─ Stream tokens back        │
└─────────────────────┘             │ └─ Return usage stats        │
                                    └──────────────────────────────┘
```

## Key Decisions

### 1. Server-Side LLM Calls

API keys NEVER touch the client. All LLM calls go through `/api/generate`. This is non-negotiable for security.

### 2. Vercel AI SDK

Use the `ai` package with `@ai-sdk/openai` / `@ai-sdk/anthropic`. Benefits:

- Unified API across providers
- Built-in streaming (`streamText`)
- Structured output (`generateObject` with Zod)
- Token usage tracking built-in

### 3. Async Engine

The `compile()` function becomes async. Each node's `process()` returns `Promise<string>`. The engine awaits each node before passing context to the next.

### 4. Prompt Engineering

System prompt structure:

```
You are a code generator. Convert the following schema to {target_language}.

Schema type: {input_type}
Schema:
{schema}

Rules:
- Generate idiomatic {target_language}
- Include proper imports
- Handle relationships as typed references
- Use proper enum/union types
- Add JSDoc comments for public APIs
```

### 5. Fallback Strategy

If `OPENAI_API_KEY` is not set, the API route returns `{ fallback: true }` and the client uses the existing regex generators. UI shows a subtle "Fallback mode" badge.

## New Files

```
src/
├── app/api/generate/
│   └── route.ts          — SSE streaming endpoint
├── lib/
│   ├── ai/
│   │   ├── client.ts     — Vercel AI SDK provider setup
│   │   ├── prompts.ts    — System prompt templates
│   │   └── types.ts      — Token usage, generation result types
│   └── compiler/
│       └── engine.ts     — Updated to async (existing file modified)
└── components/editor/
    └── streaming-output.tsx — Streaming-aware output panel
```

## Data Flow

1. User clicks "Generate" → client calls `/api/generate` with `{ schema, inputType, targetLanguage }`
2. Server builds prompt, calls `streamText()`
3. Tokens stream back via SSE
4. Client renders partial text in output panel
5. On completion, server returns `{ usage, finishReason }`
6. Client displays token count and cost

## Error Handling

- **No API key**: Return 400 with `{ fallback: true }`, client uses regex
- **Rate limit**: Return 429, client shows retry button with exponential backoff
- **Timeout**: Abort signal at 30s, return partial result with `finishReason: 'length'`
- **Invalid schema**: Return 400 with parse error details
