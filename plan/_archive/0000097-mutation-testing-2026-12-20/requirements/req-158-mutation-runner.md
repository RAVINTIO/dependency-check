---
title: "Requirement: REQ-158 - Mutation runner"
summary: "A zero-dependency runner that mutates one token at a time and reruns the tests."
status: "active"
version: "0.74.0"
---
# Requirement: REQ-158 - Mutation runner

**Feature:** 0000097-mutation-testing
**Source:** US-153
**Priority:** must-have

## User Story

As a maintainer, I see which code changes no test catches.

## Functional Requirements
- `npm run mutate -- <module> [tests...]` prints a mutation report.

## Acceptance Criteria
- [ ] AC-1: Token mutants
  - Given a module with operators inside and outside strings, comments, and regex literals
  - When the runner lists its mutants
  - Then it mutates only the code tokens, one change per mutant
- [ ] AC-2: Isolated run
  - Given a run over one module
  - When the runner tests each mutant
  - Then it works in a temp copy and leaves every working-tree file hash unchanged
- [ ] AC-3: Report
  - Given mutants that fail, pass, hang, or fail to load
  - When the run ends
  - Then the report gives each count, the score, and each survivor with its line and change

## Dependencies
- None.
