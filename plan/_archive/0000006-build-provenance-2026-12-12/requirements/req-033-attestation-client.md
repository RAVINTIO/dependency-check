---
title: "Requirement: REQ-033 - attestation client"
summary: "Fetch each attested version's Sigstore bundles from the npm registry once per run."
status: "active"
version: "0.6.0"
---
# Requirement: REQ-033 - attestation client

**Feature:** 0000006-build-provenance
**Source:** US-032
**Priority:** must-have

## User Story

As a repo owner, I get each attested version's bundle once per scan, so that the scanner can verify it.

## Functional Requirements
- `createAttestationClient({ fetch, url })` in `lib/attestations.mjs` returns `{ provenance(name, version) }`. The default `url` is the npm registry.
- The client sends `GET {url}/-/npm/v1/attestations/{name}@{version}`, with the name encoded as the registry client encodes it.
- `provenance` resolves to `{ found: true, bundle }` with the first SLSA provenance bundle, or `{ found: false }` on a 404 or an answer without one.
- The client caches each name and version for the run. Concurrent calls share one request.
- Each call sends only `Accept: application/json`, aborts after 30 seconds, and reads at most 5 MB.
- A network error, a 429, or a 5xx fails the run with `AttestationError`. Cached answers stay, and a later uncached call rejects at once.

## Acceptance Criteria
- [ ] AC-1: One call per version
  - Given 2 concurrent calls and 1 later call for one name and version
  - When `provenance` runs
  - Then the client sends 1 request with no `Authorization` header
- [ ] AC-2: Not found
  - Given a 404, or an answer with only the npm publish attestation
  - When `provenance` runs
  - Then it resolves to `{ found: false }`
- [ ] AC-3: Run-wide failure
  - Given a 503 for one version after another version answered
  - When `provenance` runs for both and for a third version
  - Then the answered version resolves, and the other 2 reject with `AttestationError`

## Dependencies
- None.
