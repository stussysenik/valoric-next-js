# Spec: Component Generation Kernel

> A chargeable kernel that turns a JSON component spec into a production-ready React component. This is the "wedge" kernel — ship it, charge for it, expand later. It is a Pipeline like any other (Input → Process → Output), but its input is a structured JSON spec instead of a schema language, and its output is a styled, accessible React component.

## ADDED Requirements

### Requirement: Component-Spec Input Parsing

SHALL the input stage parse and validate a JSON component spec into the typed IR. The spec describes a component's name, props, variant, and elements.

#### Scenario: Valid spec parses to IR

- **WHEN** the input is `{ "name": "Card", "elements": [{ "type": "div", "props": { "className": "p-4" } }] }`
- THEN it produces `IR & { kind: "component-spec" }` with `name`, `props`, `variant`, and `elements` normalized

#### Scenario: Name is required and must be PascalCase

- **WHEN** the spec has no `name`, or `name` is not a valid PascalCase identifier
- **THEN** a `CompileError & { _tag: "InvalidInput" }` is returned

#### Scenario: Elements are required and non-empty

- **WHEN** the spec has no `elements` or an empty `elements` array
- **THEN** a `CompileError & { _tag: "InvalidInput" }` is returned

#### Scenario: Element type is validated against an allowlist

- **WHEN** an element has `type: "marquee"`
- **THEN** a `CompileError & { _tag: "InvalidInput" }` is returned (not in the allowlist)

#### Scenario: Element allowlist is complete

- GIVEN the element type allowlist
- THEN it includes: `div`, `section`, `article`, `header`, `footer`, `main`, `nav`, `aside`, `span`, `p`, `h1`–`h6`, `ul`, `ol`, `li`, `button`, `a`, `img`, `form`, `input`, `textarea`, `select`, `label`, `table`, `thead`, `tbody`, `tr`, `td`, `th`

#### Scenario: Props are optional with defaults

- **WHEN** the spec omits `props`
- **THEN** props default to `[]` and compilation proceeds

#### Scenario: Variant defaults to "default"

- **WHEN** the spec omits `variant`
- **THEN** variant defaults to `"default"`

---

### Requirement: Component-Spec Validation Pass

SHALL a process stage validate the normalized IR: every prop must have a `name` and `type`, elements must have required fields for their type, and the structure must be renderable.

#### Scenario: Prop missing name is rejected

- **WHEN** an element prop has `{ "type": "string" }` but no `name`
- **THEN** a `CompileError & { _tag: "InvalidInput" }` is returned

#### Scenario: Valid spec passes validation

- **WHEN** all props have `name` + `type` and all elements have valid `type`
- **THEN** validation passes and the IR proceeds to the output stage

---

### Requirement: React Component Output

SHALL the output stage emit a production-ready, accessible React component (TypeScript + Tailwind) from the validated IR.

#### Scenario: Generates a typed component function

- **WHEN** the spec is `{ "name": "Card", "props": [{ "name": "title", "type": "string" }], "elements": [{ "type": "div" }] }`
- **THEN** the output is a `function Card({ title }: { title: string }) { return <div>{title}</div> }` (styled, not bare)

#### Scenario: Props generate a typed interface

- **WHEN** the spec declares props
- **THEN** the output includes a `Props` interface with the correct types

#### Scenario: Component uses design tokens

- **WHEN** the component is generated
- **THEN** it uses Tailwind utility classes (which resolve to the design tokens from the Theming spec), not hardcoded colors

#### Scenario: Variant prop generates conditional styling

- **WHEN** the spec declares `variant`
- **THEN** the component applies different styles per variant (e.g., `default` vs `outlined`)

#### Scenario: Component is accessible

- **WHEN** the component includes interactive elements (button, a, input)
- **THEN** they include appropriate ARIA attributes and keyboard handlers

#### Scenario: Output includes the filename

- **WHEN** the component is generated
- **THEN** the `CompileResult` filename is `<ComponentName>.tsx` (PascalCase)

---

### Requirement: Component Kernel Is a Chargeable Pipeline

SHALL the component kernel be registered as a paid kernel in the kernel catalog, gated behind Pro (or an individual purchase in the future). It follows the same Pipeline DAG contract as every other kernel.

#### Scenario: Kernel appears in the catalog as paid

- **WHEN** the kernel registry is listed
- **THEN** "Component Spec → React" appears with `pricing: "paid"`

#### Scenario: Free user sees paywall

- **WHEN** a free user selects the component kernel
- **THEN** they see an upgrade prompt (per the Billing spec)

#### Scenario: Pro user can compile

- **WHEN** a Pro user selects the component kernel and provides a valid spec
- **THEN** the component is generated and downloadable

#### Scenario: Determinism holds

- **WHEN** the same component spec is compiled twice
- **THEN** the output is byte-identical (per the Compiler Engine determinism requirement)

---

### Requirement: Component Export

SHALL the generated component be exportable as part of a project ZIP (per the Project Export spec), including a `package.json` with React and Tailwind as dependencies.

#### Scenario: Export includes tsconfig and tailwind config

- **WHEN** the user exports a generated component as a project
- **THEN** the ZIP includes `tsconfig.json` and Tailwind/PostCSS config so the component builds standalone
