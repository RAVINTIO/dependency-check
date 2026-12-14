---
title: "Requirement: REQ-106 - Not-assessed mark"
summary: "Each C++ package carries a not-assessed finding and never reads as allow."
status: "active"
version: "0.33.0"
---
# Requirement: REQ-106 - Not-assessed mark

**Feature:** 0000051-cpp-inventory
**Source:** US-102
**Priority:** must-have

## User Story

As a repo owner, I see that no C++ package got a vulnerability check, and none reads as a clean allow.

## Functional Requirements
- A `vulnerability-not-assessed` check gives each C++ record a 0-point `warn` finding.
- The decision rule lifts an `allow` to `warn` when that finding is present.
- The hash check gives each C++ record a 0-point `info` finding.

## Acceptance Criteria
- [ ] AC-1: Finding
  - Given a Conan record and a vcpkg record
  - When the checks run
  - Then each carries the not-assessed finding, and an npm record carries none
- [ ] AC-2: Decision
  - Given a C++ record with no other finding
  - When the decision rule runs
  - Then it reads `warn`
- [ ] AC-3: Hash
  - Given a C++ record
  - When the hash check runs
  - Then it gives a 0-point `info` finding

## Dependencies
- REQ-104.
