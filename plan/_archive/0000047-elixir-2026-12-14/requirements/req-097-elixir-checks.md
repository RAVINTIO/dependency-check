---
title: "Requirement: REQ-097 - Elixir checks"
summary: "Elixir packages get Hex advisories and pkg:hex SBOM entries."
status: "active"
version: "0.29.0"
---
# Requirement: REQ-097 - Elixir checks

**Feature:** 0000047-elixir
**Source:** US-093
**Priority:** must-have

## User Story

As a repo owner, I see Hex advisories, hash results, and `pkg:hex` SBOM entries for Elixir packages.

## Functional Requirements
- The OSV query names ecosystem `Hex` for an Elixir record.
- The known-vulnerability check serves `hex`.
- The SBOM writes `pkg:hex/name@version` URLs.

## Acceptance Criteria
- [ ] AC-1: Ecosystem
  - Given an Elixir record
  - When the OSV query builds
  - Then it names ecosystem `Hex`
- [ ] AC-2: Served
  - Given the known-vulnerability check
  - When its ecosystems list reads
  - Then it names `hex`
- [ ] AC-3: SBOM
  - Given a record named `plug` at 1.3.0
  - When the SBOM writes
  - Then its URL reads `pkg:hex/plug@1.3.0`

## Dependencies
- REQ-096 for the records.
