---
title: "Requirement: REQ-092 - Pub lockfiles"
summary: "pubspec.lock parses into package records with direct and dev flags."
status: "active"
version: "0.27.0"
---
# Requirement: REQ-092 - Pub lockfiles

**Feature:** 0000045-dart
**Source:** US-088
**Priority:** must-have

## User Story

As a repo owner, I see each `pubspec.lock` package scanned with its direct and dev flags.

## Functional Requirements
- Each hosted or git package gives one record named by its key.
- `direct main` and `direct overridden` read direct runtime. `direct dev` reads direct dev. `transitive` reads neither.
- SDK and path packages give no record.

## Acceptance Criteria
- [ ] AC-1: Records
  - Given a file with hosted, git, SDK, and path packages
  - When it parses
  - Then each hosted or git package gives one record, and the others give none
- [ ] AC-2: Flags and hashes
  - Given direct, dev, and transitive packages
  - When it parses
  - Then each takes its flags, a hosted `sha256` becomes the integrity, and a git package resolves to its commit
- [ ] AC-3: Refusal
  - Given text with no `packages` map, or a block with no version
  - When it parses
  - Then a lockfile error quotes no input text

## Dependencies
- None.
