---
title: "Requirement: REQ-081 - Ruby checks"
summary: "Gems get RubyGems advisories and pkg:gem SBOM entries."
status: "active"
version: "0.21.0"
---
# Requirement: REQ-081 - Ruby checks

**Feature:** 0000039-ruby
**Source:** US-077
**Priority:** must-have

## User Story

As a repo owner, I see RubyGems advisories and `pkg:gem` SBOM entries for Ruby gems.

## Functional Requirements
- The OSV query names ecosystem `RubyGems` for a gem record.
- The SBOM writes `pkg:gem` URLs with SHA-256 hashes.

## Acceptance Criteria
- [ ] AC-1: Ecosystem
  - Given a gem record
  - When the OSV query builds
  - Then it names ecosystem `RubyGems`
- [ ] AC-2: Served
  - Given the known-vulnerability check
  - When its ecosystems list reads
  - Then it names `gem`
- [ ] AC-3: SBOM
  - Given a gem with a checksum
  - When the SBOM writes
  - Then its URL reads `pkg:gem` with a SHA-256 hash

## Dependencies
- REQ-080 for the records.
