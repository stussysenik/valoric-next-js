# Spec: Project Export

## ADDED Requirements

### Requirement: Project ZIP Export

The system SHALL generate a downloadable ZIP containing a complete project scaffold.

#### Scenario: Export TypeScript project

- **WHEN** the user clicks "Export as Project" for TypeScript output
- **THEN** a ZIP downloads containing: generated `.ts` files, `package.json`, `tsconfig.json`, `README.md`

#### Scenario: Export with dependencies

- **WHEN** the target language requires dependencies (e.g., Zod)
- **THEN** `package.json` includes the required dependencies in `dependencies`

### Requirement: CLI Tool

The system SHALL provide a CLI companion for CI/CD workflows.

#### Scenario: Generate from CLI

- **WHEN** a developer runs `npx valoric generate --schema ./schema.sql --lang typescript`
- **THEN** the generated code is written to stdout or a specified output file

#### Scenario: Stdin piping

- **WHEN** a developer runs `cat schema.sql | npx valoric generate --lang zod`
- **THEN** the schema is read from stdin and generated code output to stdout

#### Scenario: Watch mode

- **WHEN** a developer runs `npx valoric generate --schema ./schema.sql --lang typescript --watch`
- **THEN** the output regenerates whenever the schema file changes

### Requirement: Config File

The system SHALL support a `.valoricrc` configuration file for project defaults.

#### Scenario: Load defaults from config

- **WHEN** a `.valoricrc` file exists in the project root with `{ "language": "typescript" }`
- **THEN** the CLI uses TypeScript as the default output language

#### Scenario: CLI flags override config

- **WHEN** `.valoricrc` specifies TypeScript but the user passes `--lang rust`
- **THEN** Rust is used (CLI flags take precedence over config file)
