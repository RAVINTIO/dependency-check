---
title: "Requirement: REQ-076 - Go modules"
summary: "go.mod and go.sum parse into Go module records with direct flags and hashes."
status: "active"
version: "0.19.0"
---
# Requirement: REQ-076 - Go modules

**Feature:** 0000037-go
**Source:** US-072
**Priority:** must-have

## User Story

As a repo owner, I see each `go.mod` module scanned, with direct flags and `go.sum` hashes.

## Functional Requirements
- Each `require` line, alone or in a block, gives one record. A `// indirect` comment clears the direct flag.
- A `replace` to a local folder drops the module. A `replace` to another module swaps the path and version.
- `module`, `go`, `toolchain`, `exclude`, `retract`, `godebug`, and `tool` lines give no module record.
- The `go.sum` line for the module version gives the `h1:` hash.

## Acceptance Criteria
- [ ] AC-1: Records
  - Given a `go.mod` with direct, indirect, and replaced modules
  - When it parses
  - Then each module gives one record with the right flag, and the local replacement gives none
- [ ] AC-2: Hashes
  - Given a `go.sum` with module and `go.mod` lines
  - When it parses
  - Then each record takes the module line's hash
- [ ] AC-3: Refusal
  - Given an unknown directive
  - When it parses
  - Then a lockfile error names the line

## Dependencies
- None.
