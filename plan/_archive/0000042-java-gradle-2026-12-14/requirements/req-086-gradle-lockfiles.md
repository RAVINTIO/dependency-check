---
title: "Requirement: REQ-086 - Gradle lockfiles"
summary: "gradle.lockfile parses into package records with dev flags."
status: "active"
version: "0.24.0"
---
# Requirement: REQ-086 - Gradle lockfiles

**Feature:** 0000042-java-gradle
**Source:** US-082
**Priority:** must-have

## User Story

As a repo owner, I see each `gradle.lockfile` package scanned, with dev flags from its configurations.

## Functional Requirements
- Each `group:artifact:version=configurations` line gives one record named `group:artifact`.
- A line whose configurations all start with `test` reads dev.
- No record reads direct, and the lockfile entry notes why.

## Acceptance Criteria
- [ ] AC-1: Records
  - Given comment, `empty=`, and dependency lines
  - When it parses
  - Then each dependency line gives one record
- [ ] AC-2: Flags and note
  - Given a line with only `test*` configurations and a line with `runtimeClasspath`
  - When it parses
  - Then the first reads dev, the second reads runtime, and a note names the missing direct flags
- [ ] AC-3: Refusal
  - Given a line with no `=`
  - When it parses
  - Then a lockfile error names the line and quotes no input text

## Dependencies
- None.
