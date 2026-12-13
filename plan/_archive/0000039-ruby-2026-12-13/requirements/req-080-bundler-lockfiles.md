---
title: "Requirement: REQ-080 - Bundler lockfiles"
summary: "Gemfile.lock parses into gem records with direct flags and checksums."
status: "active"
version: "0.21.0"
---
# Requirement: REQ-080 - Bundler lockfiles

**Feature:** 0000039-ruby
**Source:** US-076
**Priority:** must-have

## User Story

As a repo owner, I see each `Gemfile.lock` gem scanned, with direct flags and checksums.

## Functional Requirements
- Each gem version in a `GEM` or `GIT` section gives one record. Platform copies merge.
- `PATH` gems give no record. Their dependencies read direct, as do the names in `DEPENDENCIES`.
- Each `CHECKSUMS` digest of the version adds a hash.

## Acceptance Criteria
- [ ] AC-1: Records
  - Given `GEM`, `GIT`, and `PATH` sections with a gem in two platform copies
  - When it parses
  - Then each gem version gives one record and the `PATH` gem gives none
- [ ] AC-2: Flags and hashes
  - Given `DEPENDENCIES` and `CHECKSUMS` sections
  - When it parses
  - Then the named gems read direct, and each gem holds its checksums
- [ ] AC-3: Refusal
  - Given a spec line with no version
  - When it parses
  - Then a lockfile error names the line

## Dependencies
- None.
