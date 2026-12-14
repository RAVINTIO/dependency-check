---
title: "Requirement: REQ-085 - .NET checks"
summary: ".NET packages get NuGet advisories and pkg:nuget SBOM entries."
status: "active"
version: "0.23.0"
---
# Requirement: REQ-085 - .NET checks

**Feature:** 0000041-dotnet
**Source:** US-081
**Priority:** must-have

## User Story

As a repo owner, I see NuGet advisories and `pkg:nuget` SBOM entries for .NET packages.

## Functional Requirements
- The OSV query names ecosystem `NuGet` for a .NET record.
- The fix check matches OSV names without case.
- The SBOM writes `pkg:nuget` URLs with SHA-512 hashes.

## Acceptance Criteria
- [ ] AC-1: Ecosystem
  - Given a .NET record
  - When the OSV query builds
  - Then it names ecosystem `NuGet`
- [ ] AC-2: Served
  - Given the known-vulnerability check
  - When its ecosystems list reads
  - Then it names `nuget`
- [ ] AC-3: SBOM
  - Given a record with a `contentHash`
  - When the SBOM writes
  - Then its URL reads `pkg:nuget` with a SHA-512 hash

## Dependencies
- REQ-084 for the records.
