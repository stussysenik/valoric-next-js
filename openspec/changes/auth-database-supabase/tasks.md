# Tasks: Auth, Database & Supabase

- [ ] Task: Set up Supabase project and generate types
  - Acceptance: Supabase project created; `supabase/types.ts` generated from schema
  - Verify: Types include `profiles`, `graphs`, `generations` tables
  - Files: `src/lib/supabase/types.ts`

- [ ] Task: Create database tables and RLS policies
  - Acceptance: `profiles`, `graphs`, `generations` tables created with RLS enabled and policies configured
  - Verify: User A cannot read User B's graphs (test with two accounts)
  - Files: Supabase migration SQL

- [ ] Task: Create Supabase client utilities
  - Acceptance: `client.ts`, `server.ts`, `middleware.ts` export properly configured Supabase clients
  - Verify: Client works in browser components; server client works in API routes
  - Files: `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/lib/supabase/middleware.ts`

- [ ] Task: Add route protection middleware
  - Acceptance: Unauthenticated users redirected to `/sign-in` when accessing `/editor`, `/dashboard`, etc.
  - Verify: Visit `/editor` without auth → redirect; with auth → allowed
  - Files: `src/middleware.ts`

- [ ] Task: Create sign-in page
  - Acceptance: Email magic link + GitHub OAuth buttons; success shows "Check your email" message
  - Verify: Sign in flow completes; session established; redirect to `/editor`
  - Files: `src/app/(auth)/sign-in/page.tsx`, `src/components/auth/sign-in-form.tsx`

- [ ] Task: Create sign-up page
  - Acceptance: Email + password or GitHub OAuth; creates profile row on first sign-up
  - Verify: New user can sign up; profile created in database
  - Files: `src/app/(auth)/sign-up/page.tsx`

- [ ] Task: Add OAuth callback handler
  - Acceptance: `/api/auth/callback` handles Supabase auth redirect; sets session cookie
  - Verify: OAuth flow completes; user redirected to app
  - Files: `src/app/api/auth/callback/route.ts`

- [ ] Task: Add user button to navbar
  - Acceptance: Shows avatar + name when signed in; dropdown with "Sign out" option
  - Verify: Sign out clears session; redirects to landing
  - Files: `src/components/auth/user-button.tsx`, `src/components/navbar.tsx`

- [ ] Task: Migrate graph persistence to Supabase
  - Acceptance: Save/load/clear operations use Supabase instead of in-memory Map
  - Verify: Graph persists across sessions; user's graphs listed in dashboard
  - Files: `src/app/api/graphs/route.ts`, `src/components/editor/toolbar.tsx`

- [ ] Task: Connect dashboard to real data
  - Acceptance: Dashboard shows actual generation count, token usage, recent graphs from Supabase
  - Verify: Numbers match database; update after each generation
  - Files: `src/app/dashboard/page.tsx`
