---
title: "Requirement: REQ-043 - maintenance rules"
summary: "Weigh deprecation, archived and idle repos, a lone maintainer, and a low Scorecard."
status: "active"
version: "0.8.0"
---
# Requirement: REQ-043 - maintenance rules

**Feature:** 0000007-maintenance-health
**Source:** US-040
**Priority:** must-have

## User Story

As a repo owner, I see a warn for a deprecated version or an archived repo, and small weights for weaker signals.

## Functional Requirements
- `createMaintenanceHealthCheck({ registry, depsdev, now })` in `lib/checks/maintenance-health.mjs` has the id `maintenance-health`.
- It covers each entry that `skipReason` covers, and reads the packument from the registry client.
- It gives one finding per rule that applies:
  - a deprecated version: `warn`, 30 points
  - an archived repo: `warn`, 30 points
  - a `Maintained` score of 0 without the archived reason, with the newest release over 730 days old: `warn`, 10 points
  - exactly 1 maintainer: `warn`, 5 points
  - a Scorecard overall score below 3: `warn`, 5 points
- The source repo comes from the version's `repository` field through `repoUrl`. Only GitHub repos get a deps.dev call.
- A Scorecard dated over 365 days before `now` counts for nothing. So does a missing or unknown repo.
- A deps.dev failure gives one `info` finding with 0 points and the error kind.
- `prepare` reads each repo once, with at most 8 calls at once, and never throws.

## Acceptance Criteria
- [ ] AC-1: Deprecated and archived
  - Given a deprecated version whose repo reads `project is archived`
  - When the check runs
  - Then it gives 2 `warn` findings worth 30 points each
- [ ] AC-2: Weak signals
  - Given 1 maintainer, an overall score of 2.6, and an idle repo whose newest release is 800 days old
  - When the check runs
  - Then it gives findings worth 5, 5, and 10 points
- [ ] AC-3: Lag
  - Given an idle repo with a release 30 days ago, and a Scorecard 400 days old
  - When the check runs
  - Then neither adds a finding

## Dependencies
- REQ-041 and REQ-042.
