---
title: "Requirement: REQ-166 - Coverage test selection"
summary: "Per-test-file coverage picks the tests for each mutant and marks uncovered mutants."
status: "active"
version: "0.80.0"
---
# Requirement: REQ-166 - Coverage test selection

**Feature:** 0000104-coverage-test-selection
**Source:** US-161
**Priority:** must-have

## User Story

As a maintainer, each mutant runs only the tests that reach it, and I see uncovered mutants.

## Functional Requirements
- The clean run starts each test file alone with `NODE_V8_COVERAGE` set to a temp folder.

## Acceptance Criteria
- [ ] AC-1: Coverage map
  - Given V8 coverage files for a module under test
  - When the runner reads them
  - Then a position counts as covered only if the innermost range holding it has a count above 0
- [ ] AC-2: Selection
  - Given a mutant that two of three test files cover
  - When the runner tests it
  - Then it runs only those two files
- [ ] AC-3: NoCoverage
  - Given a mutant no test file covers
  - When the run ends
  - Then the report counts it as NoCoverage with no test run, and gives a score over covered mutants too

## Dependencies
- None.
