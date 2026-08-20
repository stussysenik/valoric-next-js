# Spec: Authentication

> Auth via Supabase (GitHub OAuth + magic link email). Sessions use SSR cookies. Protected routes redirect to sign-in. A `profiles` row is auto-created on first sign-up. Anonymous users can use free kernels without auth.

## ADDED Requirements

### Requirement: Email Magic-Link Authentication

SHALL the system support sign-up and sign-in via email magic link. No passwords are stored.

#### Scenario: Sign up with email

- **WHEN** a new user submits their email on the sign-up page
- **THEN** a magic link is sent and a "Check your email" confirmation screen is shown

#### Scenario: Sign in with magic link

- **WHEN** a user clicks the magic link in their email
- **THEN** they are authenticated, a session cookie is set, and they are redirected to the editor

#### Scenario: Duplicate sign-up does not reveal account existence

- **WHEN** an existing user tries to sign up again with the same email
- **THEN** they receive a magic link (no "account exists" error — prevents email enumeration)

#### Scenario: Magic link expires

- **WHEN** a magic link is older than its TTL
- **THEN** clicking it shows an "Link expired — request a new one" message

---

### Requirement: OAuth Authentication

SHALL the system support sign-in via GitHub and Google OAuth providers through Supabase.

#### Scenario: GitHub sign-in

- **WHEN** the user clicks "Continue with GitHub"
- **THEN** they are redirected to GitHub OAuth, authorize, and return to the app authenticated

#### Scenario: Google sign-in

- **WHEN** the user clicks "Continue with Google"
- **THEN** they are redirected to Google OAuth, authorize, and return to the app authenticated

#### Scenario: OAuth account links to existing email account

- **WHEN** a user signs in via GitHub with an email that already exists from a magic-link sign-up
- **THEN** the OAuth identity is linked to the existing account (one user, one profile)

#### Scenario: OAuth denial is handled gracefully

- **WHEN** the user denies the OAuth consent on the provider's page
- **THEN** they return to the app and see a "Sign-in cancelled" message (not a crash)

---

### Requirement: Route Protection

SHALL protected routes require authentication; unauthenticated users are redirected to sign-in with a return URL. Public routes remain accessible.

#### Scenario: Unauthenticated access to editor

- **WHEN** a user visits `/editor` (or `/dashboard`) without being signed in
- **THEN** they are redirected to `/sign-in?returnTo=%2Feditor`

#### Scenario: Authenticated access to editor

- **WHEN** a signed-in user visits `/editor`
- **THEN** the editor loads normally

#### Scenario: Public routes remain accessible

- **WHEN** any user visits `/` (landing), `/sign-in`, or `/store`
- **THEN** the page loads without requiring authentication

#### Scenario: Post-sign-in redirect to return URL

- **WHEN** a user signs in via `/sign-in?returnTo=%2Feditor`
- **THEN** after successful auth they are redirected to `/editor`, not the default landing

---

### Requirement: Sign Out

SHALL users be able to sign out from any authenticated page, clearing the session.

#### Scenario: Sign out from navbar

- **WHEN** a signed-in user clicks "Sign out" in the navbar dropdown
- **THEN** their session cookie is cleared and they are redirected to the landing page

#### Scenario: Sign out invalidates the session server-side

- **WHEN** a user signs out
- **THEN** the Supabase session is invalidated (the old session token no longer works)

---

### Requirement: User Profile Auto-Creation

SHALL each authenticated user have a `profiles` row created on first sign-up, keyed by their user ID.

#### Scenario: Profile auto-creation on first sign-up

- **WHEN** a user signs up for the first time
- **THEN** a `profiles` row is created with their `id`, `email`, and a default `display_name`

#### Scenario: Profile display in navbar

- **WHEN** a signed-in user views the navbar
- **THEN** their display name or email is shown in the user button

#### Scenario: Profile stores onboarding state

- GIVEN the `profiles` table
- THEN it includes an `onboarding_completed` boolean (consumed by the Onboarding spec)

---

### Requirement: Anonymous Usage of Free Kernels

SHALL a visitor be able to use free kernels without creating an account. Auth is only required to persist projects/builds or access paid features.

#### Scenario: Anonymous user generates TypeScript from SQL

- **WHEN** a visitor on the homepage pastes SQL and clicks Generate
- **THEN** TypeScript interfaces appear in the output panel (no sign-in prompt)

#### Scenario: Anonymous user downloads result

- **WHEN** an anonymous user clicks "Download"
- **THEN** the file downloads (no sign-in prompt)

#### Scenario: Persisting requires auth

- **WHEN** an anonymous user tries to "Save project"
- **THEN** they are prompted to sign in, and the project is saved to their account after auth
