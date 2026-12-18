---
title: "Requirement: REQ-149 - Parallel registry reads"
summary: "Run check reads in parallel with a per-host cap of 8."
status: "active"
version: "0.67.0"
---
# Requirement: REQ-149 - Parallel registry reads

**Feature:** 0000087-parallel-registry-reads
**Source:** US-145
**Priority:** must-have

## User Story

As a CI owner, I scan a large lockfile in less time. No registry sees more than 8 reads in flight from one scan.

## Functional Requirements
- A fetch wrapper caps requests in flight per host at 8.
- Check prepare steps start together.
- Packages score up to 8 at a time, in a stable report order.

## Acceptance Criteria
- [ ] AC-1: Host cap
  - Given 20 requests to one host and 2 to another
  - When they start at once
  - Then the first host sees at most 8 in flight, and the second host never waits on the first
- [ ] AC-2: Parallel prepare
  - Given two checks whose prepare steps each wait on a read
  - When the scan prepares them
  - Then both start before either ends
  - And a prepare that throws maps to a failure finding
- [ ] AC-3: Parallel scoring
  - Given packages whose checks finish in reverse order
  - When the scan scores them
  - Then up to 8 score at once
  - And the report lists packages in lockfile order with findings in check order

## Dependencies
- REQ-148 registry read cache.
