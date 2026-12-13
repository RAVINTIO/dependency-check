---
title: "Requirement: REQ-041 - deps.dev client"
summary: "Read the OpenSSF Scorecard of each GitHub repo from deps.dev once per run."
status: "active"
version: "0.8.0"
---
# Requirement: REQ-041 - deps.dev client

**Feature:** 0000007-maintenance-health
**Source:** US-038
**Priority:** must-have

## User Story

As a repo owner, I get each source repo's Scorecard read once per scan, so that the scanner can weigh it.

## Functional Requirements
- `createDepsDevClient({ fetch, url })` in `lib/depsdev.mjs` returns `{ project(owner, repo) }`. The default `url` is `https://api.deps.dev`.
- The client sends `GET {url}/v3/projects/github.com%2F{owner}%2F{repo}`, with owner and repo lower-cased and checked against `[a-z0-9_.-]+`.
- `project` resolves to `{ found: false }` on a 404, or to `{ found: true, scorecard }`.
- `scorecard` is null when the body holds none. Otherwise it holds `date`, `overall`, `maintainedScore`, and `archived`.
- `archived` is true when the `Maintained` check reason starts with `project is archived`.
- A 429, a 5xx, a network failure, or a timeout fails the run. Later calls reject with that failure and send no request.
- A body over 2 MB, bad JSON, or another status rejects with `DepsDevError` for that repo only.
- The client caches each repo for the run, shares concurrent calls, sends only `Accept`, and aborts after 30 seconds.

## Acceptance Criteria
- [ ] AC-1: Scorecard
  - Given a deps.dev body for an archived repo
  - When `project` runs
  - Then it resolves to the date, the overall score, a `Maintained` score of 0, and `archived` true
- [ ] AC-2: Not found
  - Given a 404
  - When `project` runs twice
  - Then it resolves to `found: false` and sends 1 request
- [ ] AC-3: Run-wide failure
  - Given a 503
  - When `project` runs for 2 repos
  - Then both reject with kind `status`, and only 1 request goes out

## Dependencies
- None.
