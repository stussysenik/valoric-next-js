# Tasks: AI Streaming Generation

- [ ] Task: Add Vercel AI SDK dependencies
  - Acceptance: `ai`, `@ai-sdk/openai`, `@ai-sdk/anthropic` installed and importable
  - Verify: `npm run build` succeeds
  - Files: `package.json`

- [ ] Task: Create AI client module
  - Acceptance: `lib/ai/client.ts` exports a configured provider based on env vars
  - Verify: Unit test passes for provider selection logic
  - Files: `src/lib/ai/client.ts`

- [ ] Task: Create prompt templates
  - Acceptance: `lib/ai/prompts.ts` exports `buildSystemPrompt(inputType, targetLanguage)` and `buildUserMessage(schema)`
  - Verify: Prompt contains schema, language, and rules
  - Files: `src/lib/ai/prompts.ts`

- [ ] Task: Create `/api/generate` route with SSE streaming
  - Acceptance: POST with `{ schema, inputType, targetLanguage }` streams tokens back; returns usage stats on completion
  - Verify: Manual test with curl shows streaming response
  - Files: `src/app/api/generate/route.ts`

- [ ] Task: Update compiler engine to async
  - Acceptance: `compile()` returns `Promise<CompileResult>`; each node's process is awaited
  - Verify: Existing tests pass (with async updates)
  - Files: `src/lib/compiler/engine.ts`

- [ ] Task: Create streaming output panel component
  - Acceptance: `StreamingOutput` renders partial text as it streams; shows token count on completion
  - Verify: Component renders correctly in storybook/manual test
  - Files: `src/components/editor/streaming-output.tsx`

- [ ] Task: Add fallback mode detection
  - Acceptance: When API returns `{ fallback: true }`, client uses regex generators and shows "Fallback mode" badge
  - Verify: Remove API key → fallback activates; restore key → streaming resumes
  - Files: `src/components/editor/toolbar.tsx`, `src/components/editor/streaming-output.tsx`

- [ ] Task: Add token usage display
  - Acceptance: After generation, shows "X input tokens · Y output tokens · $0.00 cost"
  - Verify: Numbers match API response
  - Files: `src/components/editor/streaming-output.tsx`

- [ ] Task: Write tests for AI generation
  - Acceptance: Tests cover prompt building, provider selection, fallback logic, streaming parsing
  - Verify: `npm test` passes with >80% coverage on `lib/ai/`
  - Files: `src/lib/ai/__tests__/*.test.ts`
