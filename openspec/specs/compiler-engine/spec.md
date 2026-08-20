# Spec: Compiler Engine

> The deterministic generation core. A Pipeline (DAG of nodes) is executed against a Source to produce an immutable Build. Runs client-side. Same kernel + same source = same build, always.

## ADDED Requirements

### Requirement: Pipeline Is a DAG

SHALL a Pipeline be a directed acyclic graph of nodes connected by edges. It MUST have at least one output node. Edges reference only nodes that exist in the graph.

#### Scenario: Cyclic graph is rejected

- GIVEN a pipeline definition whose edges form a cycle
- WHEN the pipeline is validated
- THEN a `CompileError & { _tag: "CycleDetected" }` is returned

#### Scenario: Missing output node is rejected

- GIVEN a pipeline with no output node
- WHEN the pipeline is validated
- THEN a `CompileError & { _tag: "NoOutputNode" }` is returned

#### Scenario: Dangling edge is rejected

- GIVEN a pipeline whose edge references a node ID not in the graph
- WHEN the pipeline is validated
- THEN a `CompileError & { _tag: "InvalidEdge" }` is returned

#### Scenario: Valid DAG compiles

- GIVEN a pipeline with one input, one process, and one output node connected linearly
- WHEN the pipeline is compiled against a valid source
- THEN a `Build` is produced

---

### Requirement: Node Kinds Are Exhaustive and Typed

SHALL a node be one of exactly three kinds: `input`, `process`, `output`. Each kind has a defined role in the pipeline.

#### Scenario: Input node ingests a source

- GIVEN an input node with operation `"sql-ddl"`
- WHEN it receives a raw SQL string
- THEN it produces a typed `IR` value

#### Scenario: Process node transforms IR

- GIVEN a process node with operation `"type-map"`
- WHEN it receives a typed `IR`
- THEN it returns a transformed typed `IR`

#### Scenario: Output node produces a Build

- GIVEN an output node with operation `"typescript"`
- WHEN it receives a typed `IR`
- THEN it returns a `CompileResult` (code string + metadata)

#### Scenario: Unknown node kind is unrepresentable

- GIVEN the `NodeKind` type
- WHEN a developer attempts to add a fourth kind without updating the union
- THEN the exhaustiveness checker forces all matchers to be updated

---

### Requirement: Intermediate Representation Is Typed

SHALL the compiler pipeline use a typed `IR` discriminated union — not JSON strings — as the intermediate representation between stages. Each variant corresponds to a parsed input format.

#### Scenario: Input stage produces typed IR

- GIVEN a raw SQL DDL string
- WHEN `parseInput("sql-ddl", raw)` is called
- THEN the result is `IR & { kind: "sql-ddl" }`, not a `string`

#### Scenario: Process stage preserves typed IR

- GIVEN a typed `IR` value
- WHEN `runProcess(node, ir)` is called
- THEN the result is also a typed `IR` (possibly a different variant)

#### Scenario: Output stage consumes typed IR

- GIVEN a typed `IR` value
- WHEN `runOutput(node, ir)` is called
- THEN the result is `CompileResult`

#### Scenario: Exhaustiveness is enforced

- GIVEN a function that pattern-matches the `IR` union
- WHEN a new `IR` variant is added but the matcher is not updated
- THEN the TypeScript compiler reports an error

---

### Requirement: Type-Mapping Functions Are Pure

SHALL all type-mapping functions (`sqlToTS`, `prismaToZod`, `jsonSchemaToTS`, `graphqlToTS`, etc.) be exported pure functions, testable in isolation without constructing a full pipeline graph.

#### Scenario: `sqlToTS` is directly importable

- GIVEN a test file
- WHEN importing `{ sqlToTS }` from the mappings module
- THEN the import succeeds and the function is callable with a string argument

#### Scenario: `sqlToTS("INT")` returns `"number"`

- GIVEN the mapping function
- WHEN called with `"INT"`
- THEN it returns `"number"`

#### Scenario: Mappings have no side effects

- GIVEN any mapping function
- WHEN called 1000 times with the same input
- THEN it returns the same result every time and produces no I/O

#### Scenario: Every supported mapping has a test

- GIVEN the 12 pipelines listed in SPEC.md §4.1
- WHEN the test suite runs
- THEN each pipeline's core mapping has at least one pure-function unit test

---

### Requirement: Compilation Returns Result, Never Throws

SHALL `compile()` return `Result<CompileResult, CompileError>` rather than throwing exceptions. All error paths are encoded in the type.

#### Scenario: Compilation never throws

- GIVEN any valid or invalid graph and input
- WHEN `compile(graph, input)` is called
- THEN it never throws — errors are returned as `Err(CompileError)`

#### Scenario: Success path returns a Build

- GIVEN a valid graph and valid input
- WHEN `compile(graph, input)` is called
- THEN it returns `Ok(build)` where `build` satisfies the `Build` type

#### Scenario: Parse failure returns InvalidInput

- GIVEN valid graph but malformed input
- WHEN `compile(graph, input)` is called
- THEN it returns `Err({ _tag: "InvalidInput", ... })`

---

### Requirement: Compilation Is Deterministic

SHALL the compiler be deterministic: the same kernel + same source always produces the same build. No randomness, no time dependence, no network calls inside the pure stages.

#### Scenario: Identical inputs produce identical output

- GIVEN a pipeline and source
- WHEN `compile(pipeline, source)` is called twice
- THEN the resulting `Build.code` is byte-identical both times

#### Scenario: No network calls in pure stages

- GIVEN a compile run with network disabled
- WHEN the compiler executes
- THEN it completes successfully (the pure compiler has no `fetch`, no env access)

---

### Requirement: Pipeline Supports the 12 Standard Kernels

SHALL the engine support the 12 pipelines in SPEC.md §4.1, each as a pre-built kernel selectable in the UI.

#### Scenario: All 12 kernels are registered

- GIVEN the kernel registry
- WHEN listing available kernels
- THEN all 12 entries from SPEC.md §4.1 are present with correct input/output types

#### Scenario: Each kernel produces valid output for its example input

- GIVEN each kernel's `exampleInput`
- WHEN compiled through its pipeline
- THEN the output is non-empty and matches the declared output format
