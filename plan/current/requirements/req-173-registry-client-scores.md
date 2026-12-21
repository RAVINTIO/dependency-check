---
title: "Requirement: REQ-173 - Registry client scores"
summary: "Four registry clients score at least 90% with every mutator."
status: "active"
version: "0.83.0"
---
# Requirement: REQ-173 - Registry client scores

**Feature:** 0000108-registry-client-mutation
**Source:** US-168
**Priority:** must-have

## User Story

As a maintainer, the tests of each registry client fail when its logic breaks.

## Functional Requirements
- Add exact-value tests through exported functions. Mark only equivalent mutants with a reasoned Stryker disable comment.

## Acceptance Criteria
- [ ] AC-1: Score
  - Given every mutator family
  - When the runner mutates `pypi-info.mjs`, `cran-info.mjs`, `rubygems-info.mjs`, and `depsdev-versions.mjs`
  - Then each module scores at least 90%

## Dependencies
- None.
