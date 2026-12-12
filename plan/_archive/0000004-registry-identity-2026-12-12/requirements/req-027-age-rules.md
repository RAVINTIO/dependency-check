---
title: "Requirement: REQ-027 - age rules"
summary: "Warn on a version under 7 days old or a package under 30 days old."
status: "active"
version: "0.4.0"
---
# Requirement: REQ-027 - age rules

**Feature:** 0000004-registry-identity
**Source:** US-028
**Priority:** must-have

## User Story

As a repo owner, I see a warn for a brand-new version or package, so that I review it first.

## Functional Requirements
- The check reads `time[version]` and `time.created` from the packument.
- A version published under 7 days before the scan time gives a `warn` finding worth 20 points.
- A package created under 30 days before the scan time gives a `warn` finding worth 20 points.
- A date in the future counts as age 0. A missing or invalid date gives no age finding.
- The reason gives the age in whole days.
- The scan time comes from the `now` option of `runScan`.

## Acceptance Criteria
- [ ] AC-1: New version
  - Given a version published 2 days before the scan
  - When the check runs
  - Then it returns a `warn` finding worth 20 points that says 2 days
- [ ] AC-2: New package
  - Given a package created 10 days before the scan
  - When the check runs
  - Then it returns a `warn` finding worth 20 points
- [ ] AC-3: Bad date
  - Given a version date that does not parse
  - When the check runs
  - Then it returns no age finding

## Dependencies
- REQ-025.
