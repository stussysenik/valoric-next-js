# Spec: Authentication

## ADDED Requirements

### Requirement: Email Authentication

The system SHALL support sign-up and sign-in via email with magic link.

#### Scenario: Sign up with email

- **WHEN** a new user submits their email on the sign-up page
- **THEN** a magic link is sent and a "Check your email" confirmation is shown

#### Scenario: Sign in with magic link

- **WHEN** a user clicks the magic link in their email
- **THEN** they are authenticated and redirected to the editor

#### Scenario: Duplicate sign-up

- **WHEN** an existing user tries to sign up again
- **THEN** they receive a magic link (no "account exists" error for security)

### Requirement: OAuth Authentication

The system SHALL support sign-in via GitHub and Google OAuth providers.

#### Scenario: GitHub sign-in

- **WHEN** the user clicks "Continue with GitHub"
- **THEN** they are redirected to GitHub OAuth, then back to the app authenticated

#### Scenario: Google sign-in

- **WHEN** the user clicks "Continue with Google"
- **THEN** they are redirected to Google OAuth, then back to the app authenticated

### Requirement: Route Protection

Protected routes SHALL require authentication; unauthenticated users are redirected.

#### Scenario: Unauthenticated access to editor

- **WHEN** a user visits `/editor` without being signed in
- **THEN** they are redirected to `/sign-in` with a return URL parameter

#### Scenario: Authenticated access to editor

- **WHEN** a signed-in user visits `/editor`
- **THEN** the editor loads normally

#### Scenario: Public routes remain accessible

- **WHEN** any user visits `/` (landing) or `/store`
- **THEN** the page loads without requiring authentication

### Requirement: Sign Out

Users SHALL be able to sign out from any authenticated page.

#### Scenario: Sign out from navbar

- **WHEN** a signed-in user clicks "Sign out" in the navbar dropdown
- **THEN** their session is cleared and they are redirected to the landing page

### Requirement: User Profile

Each authenticated user SHALL have a profile row created on first sign-up.

#### Scenario: Profile auto-creation

- **WHEN** a user signs up for the first time
- **THEN** a `profiles` row is created with their email and user ID

#### Scenario: Profile display

- **WHEN** a signed-in user views the navbar
- **THEN** their display name or email is shown in the user button
