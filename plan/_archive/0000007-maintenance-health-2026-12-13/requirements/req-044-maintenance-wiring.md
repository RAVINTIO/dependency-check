---
title: "Requirement: REQ-044 - maintenance wiring"
summary: "Add the maintenance-health check to every scan, with deps.dev calls through the feed fetch."
status: "active"
version: "0.8.0"
---
# Requirement: REQ-044 - maintenance wiring

**Feature:** 0000007-maintenance-health
**Source:** US-038
**Priority:** must-have

## User Story

As a repo owner, I get each source repo's Scorecard read once per scan, so that the scanner can weigh it.

## Functional Requirements
- `runScan` adds `createMaintenanceHealthCheck` to the default checks, with a deps.dev client on `osvFetch`.
- `runScan` takes a `depsDevUrl` option for tests. The default is `https://api.deps.dev`.
- The check shares the registry client of the registry identity check, so no packument gets read twice.

## Acceptance Criteria
- [ ] AC-1: Token isolation
  - Given a GitHub scan with a token
  - When the scan reaches deps.dev
  - Then the request carries no `Authorization` header and goes through `osvFetch`
- [ ] AC-2: One call per repo
  - Given 2 versions of one package from one repo
  - When the scan runs
  - Then deps.dev gets 1 request
- [ ] AC-3: Outage
  - Given deps.dev answers 503
  - When the scan runs
  - Then each covered version with a GitHub repo gets 1 info finding, and the scan finishes

## Dependencies
- REQ-041, REQ-042, and REQ-043.
