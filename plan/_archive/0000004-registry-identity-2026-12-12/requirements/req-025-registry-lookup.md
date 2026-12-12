---
title: "Requirement: REQ-025 - registry lookup"
summary: "Fetch each package name from the npm registry once per run, with a cap and a timeout."
status: "active"
version: "0.4.0"
---
# Requirement: REQ-025 - registry lookup

**Feature:** 0000004-registry-identity
**Source:** US-026
**Priority:** must-have

## User Story

As a repo owner, I get registry metadata for each package name in one scan, so that each version gets checked against its source.

## Functional Requirements
- `createRegistryClient({ fetch, url })` in `lib/registry.mjs` returns `{ packument(name) }`. The default `url` is `https://registry.npmjs.org`.
- `packument` sends `GET {url}/{name}` with the slash of a scoped name as `%2F`. It sends `Accept: application/json` and no `Authorization` header.
- Each call aborts after 30 seconds. The body cap is the shared 50 MB limit.
- A 200 answer with a JSON object resolves to `{ found: true, versions, time }`. Each map is a plain object or empty.
- A 404 answer resolves to `{ found: false }`.
- The client caches each answer by name for the run. Concurrent calls for one name share one request.
- A network failure, a timeout, a 429, or a 5xx answer raises `RegistryError` and marks the client failed. Every later call for a name not in the cache rejects with that error and sends no request. A cached name keeps its answer.
- Any other failure raises `RegistryError` for that name only. That covers another status, a body past the cap, or a body that is not a JSON object.

## Acceptance Criteria
- [ ] AC-1: One call per name
  - Given 3 calls for `a`, 2 of them at the same time, and 1 call for `@s/b`
  - When `packument` runs
  - Then the client sends 2 requests, to `/a` and `/@s%2Fb`
- [ ] AC-2: Missing name
  - Given the registry answers 404
  - When `packument` runs
  - Then it resolves to `{ found: false }`
- [ ] AC-3: Failure scope
  - Given the registry answers 403 for `a`, then 503 for `b`
  - When `packument` runs for `a`, `b`, and `c` in turn
  - Then all 3 reject with `RegistryError`, and the client sends 2 requests

## Dependencies
- None.
