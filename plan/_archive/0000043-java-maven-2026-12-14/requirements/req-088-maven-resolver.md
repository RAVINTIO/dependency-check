---
title: "Requirement: REQ-088 - Maven resolver"
summary: "The Maven resolver tree parses into package records with direct and dev flags."
status: "active"
version: "0.25.0"
---
# Requirement: REQ-088 - Maven resolver

**Feature:** 0000043-java-maven
**Source:** US-084
**Priority:** must-have

## User Story

As a repo owner, I see each package of a `pom.xml` project scanned, with direct and dev flags.

## Functional Requirements
- With `--maven`, a local scan runs the resolver in each root `pom.xml` folder.
- Each tree package gives one record named `group:artifact`. Module coordinates give none.
- Depth 1 reads direct. Scope `test` reads dev, unless another line reads runtime.

## Acceptance Criteria
- [ ] AC-1: Records
  - Given a two-module tree
  - When it parses
  - Then each package gives one record, and the module coordinates give none
- [ ] AC-2: Flags
  - Given depth 1 and depth 2 lines, with `compile` and `test` scopes
  - When it parses
  - Then depth 1 reads direct, and `test` lines read dev
- [ ] AC-3: Refusal
  - Given a tree line with no version
  - When it parses
  - Then a lockfile error names the line and quotes no input text

## Dependencies
- None.
