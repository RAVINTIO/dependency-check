---
title: "Requirement: REQ-077 - Go checks"
summary: "Go modules and the standard library get OSV advisories, hash rules, and pkg:golang SBOM entries."
status: "active"
version: "0.19.0"
---
# Requirement: REQ-077 - Go checks

**Feature:** 0000037-go
**Source:** US-073
**Priority:** must-have

## User Story

As a repo owner, I see Go advisories for modules and the standard library, and `pkg:golang` SBOM entries.

## Functional Requirements
- The `toolchain` directive, or else the `go` directive, gives a direct `stdlib` record.
- The known-vulnerability check serves `go`. Fix versions compare with the `v` prefix removed.
- `integrity-missing` accepts an `h1:` hash on a Go record and skips `stdlib`.
- The SBOM writes `pkg:golang` URLs and no hash for an `h1:` value.

## Acceptance Criteria
- [ ] AC-1: stdlib
  - Given `go 1.22` and `toolchain go1.22.3`
  - When it parses
  - Then one direct `stdlib` record has version `v1.22.3`
- [ ] AC-2: Advisories
  - Given a Go record and an OSV entry fixed in `0.23.0`
  - When the fix version reads
  - Then it is `0.23.0` for version `v0.17.0`
- [ ] AC-3: Hash and SBOM
  - Given Go records with and without an `h1:` hash
  - When the checks run
  - Then only the unhashed module warns, and the SBOM URL reads `pkg:golang`

## Dependencies
- REQ-076 for the records.
