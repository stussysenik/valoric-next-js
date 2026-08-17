# Proposal: Export, Project Scaffolding & CLI

## Why

Generated code is currently copy-pasted manually. World-class tools let you export a full project (ZIP with package.json, tsconfig, etc.) or install via CLI. This removes friction between "generated" and "running in my project" — the last mile that determines whether developers actually use the output.

## What Changes

- Add "Export as Project" button that generates a complete project scaffold
- Create ZIP download using `jszip` with: generated code, `package.json`, `tsconfig.json`, `.eslintrc`, `README.md`
- Add a CLI companion (`valoric` npm package) for CI/CD workflows: `npx valoric generate --schema ./schema.sql --lang typescript`
- CLI supports stdin piping: `cat schema.sql | npx valoric generate --lang zod`
- Add `.valoricrc` config file support for project-level defaults
- Support batch generation (multiple schemas → multiple output files)
- Add `--watch` mode for CLI that regenerates on file change

## Capabilities

### New Capabilities

- `project-export` — Full project scaffold generation and ZIP download
- `cli-tool` — Standalone CLI for CI/CD integration with stdin/stdout support, batch mode, and watch mode
- `config-file` — `.valoricrc` configuration for project-level defaults

### Modified Capabilities

- `output-generators` — Generators must produce complete, runnable files (not just type definitions)

## Impact

- **Dependencies**: Add `jszip`, `file-saver` (or native download API)
- **New Package**: `packages/valoric-cli` (separate build target)
- **API**: New `/api/export` route for server-side ZIP generation (avoids client memory issues)
- **Distribution**: CLI published to npm registry
- **File Size**: ZIP generation adds ~50KB to client bundle (or moves to server route)
