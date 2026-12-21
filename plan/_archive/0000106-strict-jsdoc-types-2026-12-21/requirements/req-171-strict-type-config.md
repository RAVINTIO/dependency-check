---
title: "Requirement: REQ-171 - Strict type config and CI"
summary: "A strict jsconfig and a CI job that runs pinned tsc through npx."
status: "active"
version: "0.82.0"
---
# Requirement: REQ-171 - Strict type config and CI

**Feature:** 0000106-strict-jsdoc-types
**Source:** US-166, US-167
**Priority:** must-have

## User Story

As a maintainer, CI fails when a source file breaks its JSDoc types under strict checks.

## Functional Requirements
- `jsconfig.json` sets `strict`, `checkJs`, and `noEmit`, and covers `src/` outside tests.
- A CI `typecheck` job installs TypeScript 7.1.2 and `@types/node` 22.20.8 with `--no-save` and `--ignore-scripts`, then runs `tsc`.

## Acceptance Criteria
- [ ] AC-1: Config and CI
  - Given the repo
  - When a pack test reads `jsconfig.json` and the test workflow
  - Then it finds the strict flags, the exact pins, and no new `package.json` dependency

## Dependencies
- None.
