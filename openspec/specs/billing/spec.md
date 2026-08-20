# Spec: Billing & Monetization

> The sole commerce model: a Pro subscription via Stripe. Free users get a capped number of builds; Pro unlocks unlimited builds + all kernels. AI generations consume credits. Pro activation is verified server-side via Stripe session + webhook. No client-side trust.

## ADDED Requirements

### Requirement: Free Tier Build Cap

SHALL free users be limited to a fixed number of builds (`FREE_LIMIT`). When they hit the limit, they MUST upgrade to Pro to continue deterministic builds. This cap is tracked client-side for anonymous users and server-side for authenticated users.

#### Scenario: Free user can build up to the limit

- **WHEN** a free user with `buildCount < FREE_LIMIT` clicks Generate
- **THEN** the build proceeds

#### Scenario: Free user at the limit sees upgrade prompt

- **WHEN** a free user with `buildCount >= FREE_LIMIT` clicks Generate
- **THEN** they see an upgrade prompt instead of a build

#### Scenario: `canBuild` invariant holds

- GIVEN any user state
- WHEN evaluating `canBuild`
- THEN it is `subscription.status === "pro" || buildCount < FREE_LIMIT`

---

### Requirement: Stripe Checkout for Pro Subscription

SHALL the Pro upgrade flow use Stripe Checkout to charge the Pro price. The checkout session is created server-side with a real Stripe Price ID.

#### Scenario: User upgrades to Pro

- **WHEN** a logged-in user clicks "Upgrade to Pro"
- **THEN** a Stripe Checkout session is created and the user is redirected to Stripe

#### Scenario: Successful payment lands on success page

- **WHEN** the user completes Stripe Checkout
- **THEN** they are redirected to `/success?session_id=...` where Pro is verified server-side

#### Scenario: Cancelled checkout returns to app

- **WHEN** the user cancels Stripe Checkout
- **THEN** they return to the app with no charge and no Pro activation

#### Scenario: Price is configurable via Stripe

- GIVEN the checkout session creation
- THEN the price comes from a Stripe Price ID (not hardcoded cents), so it can change without a deploy

---

### Requirement: Server-Side Pro Verification

SHALL Pro activation be verified server-side by retrieving the Stripe Checkout session and confirming `payment_status === "paid"`. A user cannot activate Pro by editing localStorage or crafting a URL.

#### Scenario: Paid session activates Pro

- **WHEN** `/success?session_id=cs_123` loads and the session has `payment_status: "paid"`
- **THEN** the user's subscription is set to `pro`

#### Scenario: Unpaid session does not activate Pro

- **WHEN** `/success?session_id=cs_123` loads and the session has `payment_status: "unpaid"`
- **THEN** Pro is NOT activated and the user sees a "Payment incomplete" message

#### Scenario: Forged session_id is rejected

- **WHEN** a user crafts `/success?session_id=cs_fake`
- **THEN** the server returns the session lookup from Stripe (which fails), and Pro is NOT activated

#### Scenario: LocalStorage tampering does not grant Pro

- **WHEN** a user sets `localStorage.isPro = true`
- **THEN** the server-side subscription check still returns `free` (Pro is never trusted from the client)

---

### Requirement: Stripe Webhook Lifecycle Handling

SHALL a Stripe webhook handler process subscription lifecycle events to keep the local subscription state in sync with Stripe.

#### Scenario: `checkout.session.completed` grants Pro

- **WHEN** a `checkout.session.completed` event fires for a paid session
- **THEN** the associated user's subscription is set to `pro`

#### Scenario: `customer.subscription.deleted` revokes Pro

- **WHEN** a cancellation event fires
- **THEN** the user's subscription reverts to `free`

#### Scenario: `invoice.payment_failed` flags past-due

- **WHEN** a payment-failure event fires
- **THEN** the subscription status is set to `past_due` and the user is notified

#### Scenario: Webhook signature is verified

- **WHEN** a webhook request arrives
- **THEN** the signature is verified with the Stripe webhook endpoint secret before processing (unverified requests are rejected with 400)

---

### Requirement: Webhook Idempotency

SHALL the webhook handler deduplicate events to prevent duplicate Pro grants or license creation.

#### Scenario: Duplicate event is ignored

- **WHEN** the same `evt_123` is received twice
- **THEN** only one side effect occurs (the second is a no-op)

#### Scenario: Different events are processed independently

- **WHEN** two different webhook events arrive
- **THEN** both produce their respective side effects

---

### Requirement: Pro Unlocks All Kernels and Unlimited Builds

SHALL a Pro user have access to all kernels (including paid ones) and unlimited deterministic builds.

#### Scenario: Free user hits paywall on premium kernel

- **WHEN** a free user selects a premium kernel (e.g., SQL → Rust)
- **THEN** they see an upgrade prompt

#### Scenario: Pro user accesses every kernel

- **WHEN** a Pro user selects any kernel
- **THEN** it loads without restriction

#### Scenario: Pro user has no build cap

- **WHEN** a Pro user generates
- **THEN** `canBuild` is always true regardless of `buildCount`

---

### Requirement: Credit System for AI Generations

SHALL AI generations consume credits. Credits are granted on subscription and deducted per generation. Credits never go negative.

#### Scenario: Pro grant on subscription

- **WHEN** a user's subscription becomes `pro`
- **THEN** their `credits_per_month` balance is set to the Pro allowance (500/mo per SPEC.md §7.1)

#### Scenario: Deduct on generation

- **WHEN** an AI generation completes
- **THEN** 1 credit is deducted (5 for complex/full-stack)

#### Scenario: Insufficient credits block generation

- **WHEN** a user with 0 credits initiates an AI generation
- **THEN** the generation is rejected with an "insufficient credits" message

#### Scenario: Concurrent deductions respect the limit

- **WHEN** two concurrent requests each try to deduct the last credit
- **THEN** exactly one succeeds and the other fails (atomic operation, credits never negative)

#### Scenario: Credits reset monthly

- **WHEN** a new billing period starts
- **THEN** `credits_used` resets to 0 (unused credits do not roll over, per SPEC.md §7.3)

---

### Requirement: API Input Validation on Commerce Routes

SHALL every billing-related API route validate its input with a Zod schema before processing.

#### Scenario: Checkout rejects invalid input

- **WHEN** `POST /api/checkout` receives `{ "invalid": "data" }`
- **THEN** it returns 400 with a structured error body, not 500

#### Scenario: Checkout accepts valid request

- **WHEN** `POST /api/checkout` receives valid body
- **THEN** it proceeds to create a Stripe session

#### Scenario: Credits endpoint rejects negative amounts

- **WHEN** a credits mutation receives `{ "amount": -100 }`
- **THEN** it returns 400 (credits must be non-negative)

#### Scenario: Credits endpoint rejects non-integer amounts

- **WHEN** a credits mutation receives `{ "amount": 1.5 }`
- **THEN** it returns 400 (credits must be whole numbers)
