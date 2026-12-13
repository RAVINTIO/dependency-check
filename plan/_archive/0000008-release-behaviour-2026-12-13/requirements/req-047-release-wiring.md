---
title: "Requirement: REQ-047 - release wiring"
summary: "Run the release-behaviour check in every scan with the shared registry client, and document it."
status: "active"
version: "0.9.0"
---
# Requirement: REQ-047 - release wiring

**Feature:** 0000008-release-behaviour
**Source:** US-042
**Priority:** must-have

## User Story

As a repo owner, I see a warn when a release adds an install script, and small weights for weaker changes.

## Functional Requirements
- `runScan` adds the `release-behaviour` check to the default checks, with the registry client that the identity check uses.
- The check sends no request beyond the packument.
- The docs gain a release behaviour section with each rule and its points.

## Acceptance Criteria
- [ ] AC-1: No extra call
  - Given a local scan of 2 versions of one package
  - When the scan runs
  - Then the registry gets 1 packument request for that name
- [ ] AC-2: Warn in the report
  - Given a version that adds a `postinstall` script
  - When the scan runs
  - Then the report gives it a `release-behaviour` warn worth 40 points
- [ ] AC-3: Script text stays out
  - Given a script that holds Markdown
  - When the scan writes the report
  - Then no report line holds the script text

## Dependencies
- REQ-045 and REQ-046.
