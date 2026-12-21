---
title: "Requirement: REQ-169 - Mutation reports"
summary: "Schema JSON and a self-contained HTML report."
status: "active"
version: "0.81.0"
---
# Requirement: REQ-169 - Mutation reports

**Feature:** 0000105-mutation-reports-config
**Source:** US-164
**Priority:** must-have

## User Story

As a maintainer, I read results as schema JSON or a self-contained HTML page.

## Functional Requirements
- Reporters `text`, `json`, and `html`. Files land in `reports/mutation/`.

## Acceptance Criteria
- [ ] AC-1: Schema JSON
  - Given results for two modules
  - When the json reporter runs
  - Then it writes mutation-testing-report-schema version 2 JSON with each mutant's id, mutator, replacement, location, status, and tests
- [ ] AC-2: HTML
  - Given source text with markup characters
  - When the html reporter runs
  - Then the page escapes it, shows each mutant, and carries a CSP that blocks outside loads
- [ ] AC-3: Safe output
  - Given a report folder outside the repo or behind a symlink
  - When the runner writes reports
  - Then it refuses and exits 2

## Dependencies
- None.
