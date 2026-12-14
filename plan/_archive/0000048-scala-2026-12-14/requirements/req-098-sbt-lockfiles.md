---
title: "Requirement: REQ-098 - sbt lockfiles"
summary: "build.sbt.lock parses into Maven package records."
status: "active"
version: "0.30.0"
---
# Requirement: REQ-098 - sbt lockfiles

**Feature:** 0000048-scala
**Source:** US-094
**Priority:** must-have

## User Story

As a repo owner, I see each `build.sbt.lock` module scanned as a Maven package.

## Functional Requirements
- Each dependency gives one record named `org:name`.
- A dependency whose every configuration starts with `test` reads dev.
- No record reads direct, and the lockfile entry notes why.

## Acceptance Criteria
- [ ] AC-1: Records
  - Given a lockfile with compile and test-only dependencies
  - When it parses
  - Then each gives one `org:name` record, and the test-only one reads dev
- [ ] AC-2: Hashes and note
  - Given artifacts with `sha1:` hashes
  - When it parses
  - Then each record takes a `sha1-` integrity, and a note names the missing direct flags
- [ ] AC-3: Refusal
  - Given text that is not JSON, or `lockVersion` 2
  - When it parses
  - Then a lockfile error quotes no input text

## Dependencies
- None.
