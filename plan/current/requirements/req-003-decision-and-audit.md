---
title: "Requirement: REQ-003 - decision and audit"
summary: "Run checks on each package version, score it, decide, and write an auditable report."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-003 - decision and audit

**Feature:** 0000001-scan-skeleton
**Source:** US-003
**Priority:** must-have

## User Story

As a repo owner, I get allow, warn, or block per package version with the checks that fired, so that each decision is auditable.

## Functional Requirements
- A check is an object `{ id, run(pkg, context) }`. `run` returns a list of findings.
- A finding holds `checkId`, `severity` (`info`, `warn`, or `block`), `points` from 0 to 100, and `reason`.
- The `integrity-missing` check returns one `warn` finding worth 20 points when `integrity` is empty.
- The score is the sum of finding points, capped at 100.
- The decision is `block` when any finding has `block` severity. Otherwise it is `warn` when the score reaches the warn threshold, default 20. Otherwise it is `allow`.
- `buildReport` returns JSON with `schemaVersion: 1`, `generatedAt`, `tool`, `policy`, `summary`, and `repos`.
- Each repo entry holds `fullName`, `archived`, `status` (`scanned` or `skipped`), `reason` when skipped, and `packages`.
- Each package entry holds `name`, `version`, `direct`, `dev`, `depth`, `score`, `decision`, and `findings`.
- The Markdown report escapes the backslash, `|`, backtick, `&`, `<`, and `>` in every value from a lockfile or repo. A line break becomes a space.
- `writeReport` writes `scan-{timestamp}.json` and `scan-{timestamp}.md` through a temporary file and a rename.

## Acceptance Criteria
- [ ] AC-1: Allow and warn
  - Given one package version with integrity and one without
  - When the scanner scores both with the default policy
  - Then the first gets `allow` with score 0 and the second gets `warn` with score 20 and an `integrity-missing` finding
- [ ] AC-2: Block wins
  - Given a check that returns one `block` finding worth 0 points
  - When the scanner scores the package version
  - Then the decision is `block`
- [ ] AC-3: Auditable report
  - Given one scanned repo and one skipped repo
  - When `buildReport` runs
  - Then the JSON lists both repos, the skip reason, and every finding with its check id and reason

## Dependencies
- REQ-002 supplies the package records.
