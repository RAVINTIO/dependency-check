---
title: "Requirement: REQ-165 - Mutator selection"
summary: "Named mutants, filter flags, counts per mutator, and a re-score of the core checks."
status: "active"
version: "0.79.0"
---
# Requirement: REQ-165 - Mutator selection

**Feature:** 0000103-mutator-breadth
**Source:** US-160
**Priority:** must-have

## User Story

As a maintainer, I pick mutator families per run and see counts per family.

## Functional Requirements
- `--mutators A,B` keeps only those families. `--exclude-mutators A,B` drops them.

## Acceptance Criteria
- [ ] AC-1: Names
  - Given any mutant
  - When the runner reports it
  - Then the survivor line and the JSON carry its mutator name, and the report counts each mutator
- [ ] AC-2: Filters
  - Given `--mutators` or `--exclude-mutators` with known names
  - When the runner lists mutants
  - Then it keeps only the chosen families, and an unknown name prints the known names and exits 2
- [ ] AC-3: Re-score
  - Given the four core checks
  - When the runner scores each with every family
  - Then the docs record each score, and each check below 90% gets a backlog entry

## Dependencies
- REQ-164.
