---
title: "Requirement: REQ-107 - Snapshot records"
summary: "Direct names from package.yaml give records at their snapshot versions."
status: "active"
version: "0.34.0"
---
# Requirement: REQ-107 - Snapshot records

**Feature:** 0000069-stackage-snapshot-read
**Source:** US-103
**Priority:** must-have

## User Story

As a repo owner, I see each direct dependency of a Stack project scanned at its snapshot version.

## Functional Requirements
- A line reader takes each name from every `dependencies` field of `package.yaml`.
- Each direct name gets its extra-dep version, or else its snapshot version.
- Test, benchmark, and custom-setup names count as dev.

## Acceptance Criteria
- [ ] AC-1: Direct records
  - Given a `package.yaml` and a snapshot that lists its names
  - When the Stack lockfile parses
  - Then each name gives one direct record at its snapshot version, and a pinned extra-dep reads direct
- [ ] AC-2: Dev and unmatched names
  - Given test names, `base`, and the package's own name
  - When the Stack lockfile parses
  - Then test names read dev, the others give no record, and the note counts them
- [ ] AC-3: Reader forms
  - Given list items, map keys, inline values, `when` blocks, and block scalars
  - When the reader reads them
  - Then it returns each name once and skips the block scalar lines

## Dependencies
- None.
