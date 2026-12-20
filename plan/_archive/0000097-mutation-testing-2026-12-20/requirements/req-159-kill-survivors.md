---
title: "Requirement: REQ-159 - Kill survivors"
summary: "Tests that kill the surviving mutants in four core checks."
status: "active"
version: "0.74.0"
---
# Requirement: REQ-159 - Kill survivors

**Feature:** 0000097-mutation-testing
**Source:** US-154
**Priority:** must-have

## User Story

As a scanner user, I rely on checks whose tests fail when the check breaks.

## Functional Requirements
- New tests for `registry-identity`, `known-vulnerability`, `name-traps`, and `licence`.

## Acceptance Criteria
- [ ] AC-1: Score
  - Given each of the four check modules
  - When the runner mutates it against its tests
  - Then it kills at least 90% of its mutants
- [ ] AC-2: Equivalent mutants
  - Given a mutant that no test can kill because behaviour does not change
  - When the agent reviews the survivors
  - Then the docs record it with its reason
- [ ] AC-3: Exact asserts
  - Given each new test
  - When it checks a result
  - Then it compares the full value, not membership or a prefix

## Dependencies
- None.
