---
title: "Requirement: REQ-167 - Incremental runs"
summary: "An opt-in cache reuses results for unchanged mutants and tests."
status: "active"
version: "0.80.0"
---
# Requirement: REQ-167 - Incremental runs

**Feature:** 0000104-coverage-test-selection
**Source:** US-162
**Priority:** must-have

## User Story

As a maintainer, a rerun reuses results for unchanged mutants and tests.

## Functional Requirements
- `--incremental` reads and writes `.mutate/incremental.json` under the repo root.

## Acceptance Criteria
- [ ] AC-1: Reuse
  - Given a stored result for a mutant
  - When the mutant key, the Node version, and the hashes of every file its covering tests load all match
  - Then the runner reuses the outcome with no test run, and the report counts the reuse
- [ ] AC-2: Invalidation
  - Given a change to the module, a covering test file, or any source file those tests load
  - When the runner meets that mutant
  - Then it runs the tests again and stores the new result
- [ ] AC-3: Safe cache
  - Given a missing, malformed, symlinked, or other-version cache file
  - When the runner loads it
  - Then it treats the cache as empty, and git ignores the folder

## Dependencies
- REQ-166.
