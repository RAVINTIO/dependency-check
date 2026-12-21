---
title: "Feature Brief - strict-jsdoc-types"
summary: "Strict JSDoc type checking with a pinned tsc in CI."
status: "approved"
version: "0.82.0"
---
# Feature Brief - strict-jsdoc-types

**Feature ID:** 0000106-strict-jsdoc-types

## Business Goal

The human asked whether the mutation kit uses strict TypeScript. It uses JavaScript with JSDoc types, and nothing checks them. The human approved strict checks through `npx` in CI.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Strict type config and CI | As a maintainer, CI fails when a source file breaks its JSDoc types | must-have | 1 |
| Clean strict check | As a maintainer, every source file passes the strict check today | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Sources gain type fixes with no change in behaviour |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| none | - | - |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| CI | tsc 7.1.2 | `npx`, no project dependency | Exit code 0 means no type error |

## Stack

| Concern | Decision |
|---------|----------|
| Language | JavaScript (ESM) with JSDoc types |
| Runtime | Node.js 22 |
| Framework | none |
| Frontend | none |
| Database | none |
| ORM | none |
| Testing | `node:test` |
| IaC | none |
| Cloud | none |
| Compute | local CLI |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- `jsconfig.json` with `strict`, `checkJs`, and `noEmit` over `src/`, outside tests.
- A CI job that installs pinned TypeScript and `@types/node` with `--no-save` and runs `tsc`.
- Type fixes so the check passes.

### Out of Scope
- Test files.
- Any entry in `package.json` dependencies.

### Deferred
- Strict checks on test files.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Behaviour | No test changes outcome | Clean-clone `npm test` |
| Supply chain | Exact pins, no lifecycle scripts | Pack test on the workflow |

## Constraints and Assumptions

### Constraints
- Zero dependencies in `package.json` (ADR-0002).

### Assumptions
- Type fixes keep behaviour. Impact if wrong: a regression.

## Scenario Paths

**Happy path:**

> A maintainer opens a PR. The `typecheck` job passes.

**First-run path:**

> A maintainer runs the documented `npx` command locally and sees no errors.

**Error / sad path:**

> A change passes `undefined` where a string belongs. The `typecheck` job fails with the file and line.

**Cross-session continuity:**

> `jsconfig.json` also drives editor checks.

## Acceptance Criteria

- [ ] AC-1: `jsconfig.json` sets strict `checkJs`, and a CI job runs pinned `tsc` through `npx` with no `package.json` change.
- [ ] AC-2: Strict `tsc` reports 0 errors over `src/`, outside tests, and the full suite still passes.
