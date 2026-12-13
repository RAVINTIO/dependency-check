---
title: "Requirement: REQ-045 - registry release fields"
summary: "Keep each version's install script digest, publisher, unpacked size, and dependency names in the registry slim cache."
status: "active"
version: "0.9.0"
---
# Requirement: REQ-045 - registry release fields

**Feature:** 0000008-release-behaviour
**Source:** US-041
**Priority:** must-have

## User Story

As a repo owner, I get each version's install scripts, publisher, size, and dependencies from the packument the scan already reads.

## Functional Requirements
- Each slim version keeps `installScripts`, a sha256 hex digest of its `preinstall`, `install`, and `postinstall` strings. It holds null when none of the 3 holds a non-empty string.
- Each slim version keeps `publisher`, the `_npmUser.name` string of 1 to 214 characters, else null.
- Each slim version keeps `unpackedSize`, a finite `dist.unpackedSize` of 0 or more, else null.
- Each slim version keeps `dependencies`, the sorted names in its `dependencies` object, else an empty list.
- The cache never keeps script text. The registry client sends no extra request.

## Acceptance Criteria
- [ ] AC-1: Scripts
  - Given a version with a `postinstall` script, and one with only a `test` script
  - When the client reads the packument
  - Then the first keeps a 64-character digest and the second keeps null
- [ ] AC-2: Publisher, size, and dependencies
  - Given a version with `_npmUser`, `dist.unpackedSize`, and 2 dependencies
  - When the client reads it
  - Then the slim version keeps the name, the size, and the 2 sorted names
- [ ] AC-3: Odd values
  - Given a non-string publisher, a negative size, and an array for `dependencies`
  - When the client reads them
  - Then the slim version keeps null, null, and an empty list

## Dependencies
- None.
