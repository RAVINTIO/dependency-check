---
title: "Requirement: REQ-078 - Cargo lockfiles"
summary: "Cargo.lock parses into crate records with direct flags and checksums."
status: "active"
version: "0.20.0"
---
# Requirement: REQ-078 - Cargo lockfiles

**Feature:** 0000038-rust
**Source:** US-074
**Priority:** must-have

## User Story

As a repo owner, I see each `Cargo.lock` crate scanned, with direct flags and checksums.

## Functional Requirements
- Each package with a source gives one record. A package with no source is a workspace member and gives none.
- A crate that a member names reads direct. Depth counts from the members.
- `checksum`, or a version 1 `[metadata]` checksum, becomes the crate hash.
- A version above 4 fails the read.

## Acceptance Criteria
- [ ] AC-1: Records
  - Given a lockfile with two members, registry crates, and a git crate
  - When it parses
  - Then each crate gives one record and the members give none
- [ ] AC-2: Flags and hashes
  - Given members that name crates by name and by name and version
  - When it parses
  - Then those crates read direct, and each checksum becomes the hash
- [ ] AC-3: Refusal
  - Given `version = 5`
  - When it parses
  - Then a lockfile error names the version

## Dependencies
- REQ-073 for the TOML subset reader.
