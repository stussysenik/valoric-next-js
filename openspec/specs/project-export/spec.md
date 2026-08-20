# Spec: Project Export

> Turns a Build into a runnable artifact. Two surfaces: (1) in-browser ZIP download of a complete project scaffold, and (2) a CLI companion (`valoric generate`) for CI/CD. Both share the same compiler engine.

## ADDED Requirements

### Requirement: Project ZIP Export

SHALL the system generate a downloadable ZIP containing a complete, runnable project scaffold from a Build. The ZIP includes the generated code plus the scaffolding files needed to run it.

#### Scenario: Export TypeScript project

- **WHEN** the user clicks "Export as Project" for TypeScript output
- **THEN** a ZIP downloads containing: generated `.ts` files, `package.json`, `tsconfig.json`, `README.md`

#### Scenario: Export includes required dependencies

- **WHEN** the target output requires dependencies (e.g., Zod)
- **THEN** `package.json` includes those dependencies in `dependencies`

#### Scenario: Export is runnable after install

- **WHEN** the user unzips, runs `npm install`, then `npm run dev` (or the README's command)
- **THEN** the project builds without manual fixes

#### Scenario: Full-stack export includes structure

- **WHEN** exporting a full-stack pipeline
- **THEN** the ZIP includes the directory structure from SPEC.md §4.3 (`/app/api`, `/app/components`, `/lib`, schema files, `package.json`, `tsconfig.json`, `README.md`)

#### Scenario: README includes setup instructions

- **WHEN** a project ZIP is generated
- **THEN** `README.md` contains: what was generated, how to install, how to run, and the source schema

---

### Requirement: Single-File Download

SHALL the user be able to download the generated code as a single file (not a full project) with the correct extension for the target language.

#### Scenario: Download TypeScript file

- **WHEN** the user clicks Download on TypeScript output
- **THEN** a `.ts` file downloads

#### Scenario: Download Zod file

- **WHEN** the user clicks Download on Zod output
- **THEN** a `.ts` file downloads (Zod is TypeScript)

---

### Requirement: CLI Tool for CI/CD

SHALL a CLI companion (`valoric generate`) be available for programmatic generation in CI/CD workflows. It uses the same compiler engine as the browser.

#### Scenario: Generate from a schema file

- **WHEN** a developer runs `npx valoric generate --schema ./schema.sql --lang typescript`
- **THEN** the generated code is written to stdout (or `--out` file)

#### Scenario: Read from stdin

- **WHEN** a developer runs `cat schema.sql | npx valoric generate --lang zod`
- **THEN** the schema is read from stdin and generated code is output to stdout

#### Scenario: Watch mode regenerates on change

- **WHEN** a developer runs `npx valoric generate --schema ./schema.sql --lang typescript --watch`
- **THEN** the output regenerates whenever the schema file changes

#### Scenario: Specify output file

- **WHEN** a developer passes `--out ./output/types.ts`
- **THEN** the generated code is written to that file instead of stdout

---

### Requirement: `.valoricrc` Configuration File

SHALL the CLI support a `.valoricrc` configuration file for project defaults. CLI flags take precedence over config values.

#### Scenario: Load defaults from config

- **WHEN** a `.valoricrc` file exists in the project root with `{ "language": "typescript" }`
- **THEN** the CLI uses TypeScript as the default output language

#### Scenario: CLI flags override config

- **WHEN** `.valoricrc` specifies TypeScript but the user passes `--lang rust`
- **THEN** Rust is used (CLI flags take precedence)

#### Scenario: Config specifies default schema path

- **WHEN** `.valoricrc` includes `{ "schema": "./db/schema.sql" }`
- **THEN** the CLI uses that schema path when `--schema` is not provided

---

### Requirement: Copy to Clipboard

SHALL the in-browser output panel provide a one-click Copy action for the generated code.

#### Scenario: Copy works

- **WHEN** the user clicks Copy
- **THEN** the full generated code is on the clipboard and a "Copied" toast confirms it

#### Scenario: Copy includes all files for multi-file output

- **WHEN** the output has multiple files and the user clicks Copy
- **THEN** all files are copied (concatenated with file-path headers, or the active tab's file is copied — behavior is consistent and documented)
