---
title: "Requirement: REQ-084 - NuGet lockfiles"
summary: "packages.lock.json parses into package records with direct flags and hashes."
status: "active"
version: "0.23.0"
---
# Requirement: REQ-084 - NuGet lockfiles

**Feature:** 0000041-dotnet
**Source:** US-080
**Priority:** must-have

## User Story

As a repo owner, I see each `packages.lock.json` package scanned, with direct flags and hashes.

## Functional Requirements
- Each package name and version gives one record across every framework key. `Project` entries give none.
- A `Direct` entry under any framework reads direct.
- Each `contentHash` becomes an SRI `sha512-` integrity.

## Acceptance Criteria
- [ ] AC-1: Records
  - Given two framework keys that share a package, and a `Project` entry
  - When it parses
  - Then the shared package gives one record, and the project gives none
- [ ] AC-2: Flags and hashes
  - Given `Direct` and `Transitive` entries with `contentHash` values
  - When it parses
  - Then `Direct` entries read direct, and each record holds a `sha512-` integrity
- [ ] AC-3: Refusal
  - Given text that is not JSON, or `version` 3
  - When it parses
  - Then a lockfile error quotes no input text

## Dependencies
- None.
