---
title: "Requirement: REQ-058 - unused dependencies and reachability"
summary: "Flag a direct runtime dependency that no source file imports, and halve an advisory warn on a dev-only package."
status: "active"
version: "0.13.0"
---
# Requirement: REQ-058 - unused dependencies and reachability

**Feature:** 0000012-policy-reachability
**Source:** US-053, US-054
**Priority:** must-have

## User Story

As a repo owner, I see points on a direct dependency that no source file imports. I also see a lower weight on an advisory for a dev-only package.

## Functional Requirements
- `createUnusedDependencyCheck()` reads the import result from the per-repo context.
- A direct, non-dev entry whose name no source file or root script imports gets `warn` worth 10 points.
- A `@types/` entry, a dev entry, and a transitive entry never get the finding.
- A skipped import read gives no finding.
- The known-vulnerability check gives a dev-only entry half the points of each advisory warn, rounded down.
- The reason of a halved finding ends with `Dev only.`
- A malware or KEV block on a dev-only entry stays a block.

## Acceptance Criteria
- [ ] AC-1: Unused
  - Given a direct runtime dependency that no file imports
  - When the check runs
  - Then it gives warn 10, and the package stays under the warn threshold
- [ ] AC-2: Skips
  - Given a dev, `@types`, or transitive entry, or a skipped import read
  - When the check runs
  - Then it gives no finding
- [ ] AC-3: Dev weight
  - Given a high advisory worth 40 points on a dev-only entry
  - When the known-vulnerability check runs
  - Then the finding carries 20 points, and a KEV advisory still blocks

## Dependencies
- REQ-057.
