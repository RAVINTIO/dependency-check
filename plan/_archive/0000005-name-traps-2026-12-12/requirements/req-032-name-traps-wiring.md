---
title: "Requirement: REQ-032 - name traps wiring"
summary: "Add the check to every scan, with one list client, the shared registry client, and a CLI flag."
status: "active"
version: "0.5.0"
---
# Requirement: REQ-032 - name traps wiring

**Feature:** 0000005-name-traps
**Source:** US-031
**Priority:** must-have

## User Story

As a repo owner, I see a warn for a private name with a public twin, so that I fix my registry setting.

## Functional Requirements
- `runScan` builds one popular names client and adds the `name-traps` check after the registry identity check.
- The check gets its own registry client, so a failed public lookup never stops the registry identity lookups.
- `runScan` takes `popularUrl` and `publicLookup` options. `publicLookup` defaults to true.
- The CLI flag `--no-public-lookup` sets `publicLookup` to false.
- List and registry calls go through `osvFetch`, never the GitHub fetch.
- The test fakes answer the list URL with a short list.

## Acceptance Criteria
- [ ] AC-1: Token isolation
  - Given a scan with a GitHub fetch and a feed fetch
  - When the scan runs
  - Then the list request goes through the feed fetch with no `Authorization` header
- [ ] AC-2: CLI flag
  - Given `--no-public-lookup` and a private-host entry
  - When the CLI scans
  - Then the registry gets no request for that name
- [ ] AC-3: List failure
  - Given the list URL answers 503
  - When the scan runs
  - Then each package version that the rule covers gets one info finding, and the scan exits normally

## Dependencies
- REQ-029, REQ-030, and REQ-031.
