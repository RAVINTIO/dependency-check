---
title: "Requirement: REQ-028 - scan wiring"
summary: "Add the registry check to the default checks with one shared client."
status: "active"
version: "0.4.0"
---
# Requirement: REQ-028 - scan wiring

**Feature:** 0000004-registry-identity
**Source:** US-026
**Priority:** must-have

## User Story

As a repo owner, I get registry metadata for each package name in one scan, so that each version gets checked against its source.

## Functional Requirements
- `runScan` builds one registry client for the run and adds the `registry-identity` check to the default checks.
- `runScan` takes a `registryUrl` option. Registry calls go through `osvFetch`, never the GitHub fetch.
- The check prepare step fetches each unique name in the repo with at most 8 calls at once.
- The CLI test fake answers registry calls from the lockfiles it serves, with hashes that match and old dates.

## Acceptance Criteria
- [ ] AC-1: Token isolation
  - Given a scan with a GitHub fetch and a feed fetch
  - When the scan runs
  - Then every registry request goes through the feed fetch with no `Authorization` header
- [ ] AC-2: Concurrency
  - Given 20 unique names
  - When the scan runs
  - Then at most 8 registry calls are in flight at once
- [ ] AC-3: Skipped entries
  - Given a git entry and an entry on another registry host
  - When the scan runs
  - Then each gets a 0-point info finding and the registry gets no request

## Dependencies
- REQ-025.
