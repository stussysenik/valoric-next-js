# Spec: levelsio MVP

## ADDED Requirements

### Requirement: Free Kernel Works Without Auth

SHALL a visitor be able to use the 5 free kernels without creating an account.

#### Scenario: Anonymous user generates TypeScript from SQL

- GIVEN a visitor on the homepage
- WHEN they paste `CREATE TABLE users (id INT, name VARCHAR(100))` and click Generate
- THEN TypeScript interfaces appear in the output panel within 2 seconds

#### Scenario: Anonymous user downloads result

- GIVEN generated output
- WHEN the user clicks "Download ZIP"
- THEN a ZIP file downloads containing the generated code

### Requirement: Auth Persists Projects

SHALL a logged-in user have their projects and builds saved.

#### Scenario: User creates a project

- GIVEN a logged-in user
- WHEN they create a project named "My App"
- THEN it appears in their dashboard project list

#### Scenario: User returns to a previous build

- GIVEN a logged-in user with a previous build
- WHEN they open the dashboard and click on that build
- THEN the build output is displayed

### Requirement: Stripe Checkout Charges Real Money

SHALL the Pro upgrade flow charge $29 via Stripe.

#### Scenario: User upgrades to Pro

- GIVEN a logged-in user on the free tier
- WHEN they click "Upgrade to Pro" and complete Stripe Checkout
- THEN their account is upgraded and all premium kernels are unlocked

#### Scenario: Webhook grants Pro access

- GIVEN a completed Stripe checkout
- WHEN the webhook fires
- THEN the user's subscription is recorded and premium features unlock

### Requirement: Pro Tier Unlocks All Kernels

SHALL a Pro user have access to all 12+ kernels.

#### Scenario: Free user hits paywall

- GIVEN a free-tier user
- WHEN they select a premium kernel (e.g., SQL→Rust)
- THEN they see an upgrade prompt

#### Scenario: Pro user accesses everything

- GIVEN a Pro user
- WHEN they select any kernel
- THEN it loads without restriction

### Requirement: Deploy to Vercel

SHALL the app be deployed to a public URL.

#### Scenario: App is live

- GIVEN the deployment pipeline
- WHEN code is pushed to main
- THEN the app is available at valoric.app (or similar)
