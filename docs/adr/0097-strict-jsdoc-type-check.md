# ADR-0097: Strict JSDoc type check

**Status:** Accepted
**Date:** 2026-12-21
**Decided by:** agent

## Context

The code uses JavaScript with JSDoc types, and nothing checks them. The human approved strict checks with `tsc` through `npx` in CI only. ADR-0002 keeps `package.json` free of dependencies.

## Options

1. Convert the code to TypeScript files with a build step.
2. Keep JavaScript, add a strict `jsconfig.json`, and run pinned `tsc` in CI.
3. Add TypeScript as a dev dependency.

## Decision

Option 2. It keeps the code runnable with no build. Option 3 breaks ADR-0002. CI installs TypeScript 7.1.2 and `@types/node` 22.20.8 with `--no-save` and `--ignore-scripts`. Test files stay outside the check for now.

## Consequences

- A new `typecheck` CI job fails on any strict type error in `src/` outside tests.
- `jsconfig.json` also drives editor checks.
- Bumping TypeScript means editing one pin in the workflow.
