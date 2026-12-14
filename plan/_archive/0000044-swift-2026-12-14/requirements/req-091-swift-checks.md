---
title: "Requirement: REQ-091 - Swift checks"
summary: "Swift packages get SwiftURL advisories and pkg:swift SBOM entries."
status: "active"
version: "0.26.0"
---
# Requirement: REQ-091 - Swift checks

**Feature:** 0000044-swift
**Source:** US-087
**Priority:** must-have

## User Story

As a repo owner, I see SwiftURL advisories and `pkg:swift` SBOM entries for Swift packages.

## Functional Requirements
- The OSV query names ecosystem `SwiftURL` for a Swift record.
- The fix check matches SwiftURL names without case.
- The SBOM writes `pkg:swift/host/owner/repo` URLs.

## Acceptance Criteria
- [ ] AC-1: Ecosystem
  - Given a Swift record
  - When the OSV query builds
  - Then it names ecosystem `SwiftURL`
- [ ] AC-2: Served
  - Given the known-vulnerability check
  - When its ecosystems list reads
  - Then it names `swift`
- [ ] AC-3: SBOM
  - Given a record named `github.com/apple/swift-nio`
  - When the SBOM writes
  - Then its URL reads `pkg:swift/github.com/apple/swift-nio`

## Dependencies
- REQ-090 for the records.
