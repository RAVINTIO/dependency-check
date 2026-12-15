---
title: "Requirement: REQ-140 - PyPI, Go, Java, and Swift reputation"
summary: "Weigh young PyPI, Maven, and NuGet packages by their deps.dev dependents."
status: "active"
version: "0.59.0"
---
# Requirement: REQ-140 - PyPI, Go, Java, and Swift reputation

**Feature:** 0000079-depsdev-reputation
**Source:** US-136
**Priority:** must-have

## User Story

As a Python, Java, or .NET project owner, I see a warn on a new package that no other package depends on.

## Functional Requirements
- A deps.dev stats client reads publish times and dependents.
- The reputation check warns on a new package with no dependents and no download data.

## Acceptance Criteria
- [ ] AC-1: New and unused
  - Given a PyPI package first published 20 days before the scan
  - When deps.dev reports no dependents
  - Then the reputation check warns at 5 points
- [ ] AC-2: Older package
  - Given a package first published 3 years before the scan
  - When the reputation check runs
  - Then it gives no finding
  - And it sends no dependents request
- [ ] AC-3: Failed read
  - Given a deps.dev read that fails
  - When the reputation check runs
  - Then it gives an `info` finding

## Dependencies
- None.
