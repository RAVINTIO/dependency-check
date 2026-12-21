---
title: "Requirement: REQ-170 - Disable comments"
summary: "Stryker disable and restore comments make matched mutants Ignored."
status: "active"
version: "0.81.0"
---
# Requirement: REQ-170 - Disable comments

**Feature:** 0000105-mutation-reports-config
**Source:** US-165
**Priority:** must-have

## User Story

As a maintainer, I mark known equivalent mutants with a comment.

## Functional Requirements
- The Stryker comment forms, with `all` or a comma list of mutator names, and an optional reason after `:`.

## Acceptance Criteria
- [ ] AC-1: Next line
  - Given `// Stryker disable next-line <names>`
  - When the runner lists mutants
  - Then mutants on the next line from those families become Ignored
- [ ] AC-2: Ranges
  - Given `// Stryker disable <names>` and a later `// Stryker restore <names>`
  - When the runner lists mutants
  - Then mutants between them from those families become Ignored
- [ ] AC-3: Score
  - Given Ignored mutants
  - When the run ends
  - Then the report counts them, runs no test for them, and leaves them out of the score

## Dependencies
- None.
