---
title: "Requirement: REQ-096 - Mix lockfiles"
summary: "mix.lock parses into package records named by Hex package."
status: "active"
version: "0.29.0"
---
# Requirement: REQ-096 - Mix lockfiles

**Feature:** 0000047-elixir
**Source:** US-092
**Priority:** must-have

## User Story

As a repo owner, I see each `mix.lock` package scanned under its Hex name.

## Functional Requirements
- Each Hex entry gives one record named by the package atom in its tuple.
- Each git entry gives one record named by its key, with the commit as the version.
- No record reads direct, and the lockfile entry notes why.

## Acceptance Criteria
- [ ] AC-1: Records
  - Given a file with Hex entries, a renamed Hex entry, and a git entry
  - When it parses
  - Then each entry gives one record, and the renamed entry takes its package name
- [ ] AC-2: Hashes and note
  - Given a Hex entry with an outer hash, an older Hex entry without one, and a git entry
  - When it parses
  - Then the outer hash becomes the integrity, the git entry resolves to its commit, and a note names the missing direct flags
- [ ] AC-3: Refusal
  - Given text with no map, or an entry of an unknown kind
  - When it parses
  - Then a lockfile error quotes no input text

## Dependencies
- None.
