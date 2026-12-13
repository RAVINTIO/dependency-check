---
title: "Requirement: REQ-079 - Rust checks"
summary: "Crates get crates.io advisories and pkg:cargo SBOM entries."
status: "active"
version: "0.20.0"
---
# Requirement: REQ-079 - Rust checks

**Feature:** 0000038-rust
**Source:** US-075
**Priority:** must-have

## User Story

As a repo owner, I see crates.io advisories and `pkg:cargo` SBOM entries for Rust crates.

## Functional Requirements
- The known-vulnerability check serves every adapter, with each adapter's OSV ecosystem.
- The SBOM writes `pkg:cargo` URLs with SHA-256 hashes.

## Acceptance Criteria
- [ ] AC-1: Ecosystem
  - Given a crate record
  - When the OSV query builds
  - Then it names ecosystem `crates.io`
- [ ] AC-2: Served
  - Given the known-vulnerability check
  - When its ecosystems list reads
  - Then it names every adapter id
- [ ] AC-3: SBOM
  - Given a crate with a checksum
  - When the SBOM writes
  - Then its URL reads `pkg:cargo` with a SHA-256 hash

## Dependencies
- REQ-078 for the records.
