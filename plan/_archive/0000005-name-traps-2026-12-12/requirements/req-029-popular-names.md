---
title: "Requirement: REQ-029 - popular names"
summary: "Download the npm-high-impact list once per run and read its names as text."
status: "active"
version: "0.5.0"
---
# Requirement: REQ-029 - popular names

**Feature:** 0000005-name-traps
**Source:** US-029
**Priority:** must-have

## User Story

As a repo owner, I get a list of popular npm names once per scan, so that each name gets compared with them.

## Functional Requirements
- `createPopularClient({ fetch, url })` in `lib/popular.mjs` returns `{ load() }`. The default `url` is the raw `lib/top.js` file of `wooorm/npm-high-impact` on GitHub.
- `load` resolves to `{ all, top }`. `all` is a `Set` of every valid name. `top` lists the first 5,000 valid unscoped names in file order.
- The client reads each single-quoted string that forms a valid npm name. It never runs the file.
- The client downloads the file once per run. Concurrent calls share one request, and a failure stays for the run.
- Each call sends only `Accept: text/plain`, aborts after 30 seconds, and reads at most 5 MB.
- A failed request, a non-2xx answer, a body past the cap, or a file with no valid name raises `PopularListError`.

## Acceptance Criteria
- [ ] AC-1: One download
  - Given 2 concurrent calls and 1 later call
  - When `load` runs
  - Then the client sends 1 request
- [ ] AC-2: Text only
  - Given a file with valid names, an invalid name, and code such as `process.exit(1)`
  - When `load` runs
  - Then `all` holds the valid names only, and the process goes on
- [ ] AC-3: Failure
  - Given the server answers 503
  - When `load` runs twice
  - Then both calls reject with `PopularListError` and the client sends 1 request

## Dependencies
- None.
