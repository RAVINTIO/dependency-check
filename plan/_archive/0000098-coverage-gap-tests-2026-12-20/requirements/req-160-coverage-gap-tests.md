---
title: "Requirement: REQ-160 - Coverage gap tests"
summary: "Tests that lift branch coverage and mutation scores in fourteen modules."
status: "active"
version: "0.75.0"
---
# Requirement: REQ-160 - Coverage gap tests

**Feature:** 0000098-coverage-gap-tests
**Source:** US-155
**Priority:** must-have

## User Story

As a maintainer, I trust that each registry and lockfile branch has a test that fails when it breaks.

## Functional Requirements
- New tests for the fourteen modules in the brief.

## Acceptance Criteria
- [ ] AC-1: Branch coverage
  - Given each listed module
  - When the coverage run ends
  - Then it shows 90% branch coverage or more, or the docs record each unreachable branch
- [ ] AC-2: Mutation score
  - Given each listed module
  - When the mutation runner tests it
  - Then it scores 85% or more
- [ ] AC-3: Hostile input
  - Given each registry client
  - When a test feeds it a hostile name, an oversized body, a 404, or a server error
  - Then the test checks the exact result

## Dependencies
- None.
