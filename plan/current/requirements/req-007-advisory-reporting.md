---
title: "Requirement: REQ-007 - advisory reporting"
summary: "Wire the check into the scan and carry advisory detail into both reports."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-007 - advisory reporting

**Feature:** 0000002-known-vulnerabilities
**Source:** US-007
**Priority:** must-have

## User Story

As a repo owner, I see the advisory id, aliases, and fix version in the report, so that I know how to fix it.

## Functional Requirements
- `runScan` adds the `known-vulnerability` check to the default checks, with one OSV client per run.
- `runScan` takes `osvApiBase` and `osvFetch` options. `osvFetch` defaults to the `fetch` option.
- `runScan` awaits each check's `prepare` with the repo's package versions before scoring.
- A finding may hold `advisory`: `{ id, aliases, severity, fixedIn, url }`. `url` is `https://osv.dev/vulnerability/{id}`.
- The JSON report keeps `advisory` on each finding. The Markdown report shows the finding reason, which names the fix version.
- The GitHub token never reaches an OSV request.

## Acceptance Criteria
- [ ] AC-1: Advisory in the JSON report
  - Given a fake OSV with one HIGH advisory for one package version
  - When the scan runs
  - Then that package entry holds a `known-vulnerability` finding with the full `advisory` object
- [ ] AC-2: Fix version in the Markdown report
  - Given the same scan
  - When the Markdown report renders
  - Then the row names the advisory id and the fix version
- [ ] AC-3: No advisories
  - Given a fake OSV with no advisories
  - When the scan runs
  - Then the decisions match a scan without the check

## Dependencies
- REQ-005 and REQ-006.
