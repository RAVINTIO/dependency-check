---
title: "Requirement: REQ-005 - OSV lookup"
summary: "Fetch the OSV advisories for every package version with few calls."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-005 - OSV lookup

**Feature:** 0000002-known-vulnerabilities
**Source:** US-005
**Priority:** must-have

## User Story

As a repo owner, I get the OSV advisories for every package version in one scan, so that no known issue escapes.

## Functional Requirements
- `createOsvClient({ fetch, apiBase })` returns `{ lookup(packages), getVuln(id) }`. `apiBase` defaults to `https://api.osv.dev`.
- `lookup` takes package version records and returns a `Map` from `{name}@{version}` to a list of advisory ids.
- `lookup` dedupes package versions and skips any that an earlier call in the same client resolved.
- `lookup` sends `POST {apiBase}/v1/querybatch` with at most 1,000 queries of `{ package: { name, ecosystem: 'npm' }, version }`.
- When a result holds `next_page_token`, `lookup` queries that package version again with `page_token` until no token remains.
- `getVuln(id)` calls `GET {apiBase}/v1/vulns/{id}` once per id per client and returns the record.
- Each call aborts after 30 seconds. A non-2xx answer or a network failure raises `OsvError` that names the status or the error name.

## Acceptance Criteria
- [ ] AC-1: Batches and dedupe
  - Given 1,500 unique package versions and 10 repeats
  - When `lookup` runs
  - Then the client sends 2 batch calls with 1,000 and 500 queries
- [ ] AC-2: Paging and record cache
  - Given one result with a `next_page_token` and two package versions that share one advisory
  - When `lookup` and `getVuln` run for every id
  - Then the client follows the token once and fetches the shared record once
- [ ] AC-3: No advisories
  - Given OSV answers with an empty object for every query
  - When `lookup` runs
  - Then each key maps to an empty list

## Dependencies
- OSV API.

## Input Validation

- [ ] Input source: OSV API JSON answers
- [ ] Allowed character pattern: advisory ids match `^[A-Za-z0-9._:-]+$`. The client drops any other id.
- [ ] maximum length: 200 characters per id
- [ ] Failure behaviour: raise `OsvError`
- [ ] Logging policy: the client logs no OSV body
