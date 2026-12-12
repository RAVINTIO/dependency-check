---
title: "Requirement: REQ-036 - provenance wiring"
summary: "Add the provenance marks to the registry cache and the build-provenance check to every scan."
status: "active"
version: "0.6.0"
---
# Requirement: REQ-036 - provenance wiring

**Feature:** 0000006-build-provenance
**Source:** US-032
**Priority:** must-have

## User Story

As a repo owner, I get each attested version's bundle once per scan, so that the scanner can verify it.

## Functional Requirements
- The registry client's slim versions keep `provenance`, true when `dist.attestations.provenance.predicateType` is an SLSA provenance type, and `repository`, the repository URL string or `null`.
- `runScan` adds `createBuildProvenanceCheck` to the default checks, with the shared registry client and an attestation client on `osvFetch`.
- The attestation client uses the same `registryUrl` option as the registry client.
- The CLI fakes answer the attestations path with 404 by default.

## Acceptance Criteria
- [ ] AC-1: Token isolation
  - Given a scan with a GitHub fetch and a feed fetch, and an attested lockfile entry
  - When the scan runs
  - Then the attestation request goes through the feed fetch with no `Authorization` header
- [ ] AC-2: Slim cache
  - Given a packument with an attested version and a repository field
  - When the registry client caches it
  - Then the slim version holds `provenance: true` and the repository URL
- [ ] AC-3: Lookup failure
  - Given the attestations path answers 503
  - When the scan runs
  - Then each attested version gets one info finding, and the scan exits normally

## Dependencies
- REQ-033, REQ-034, and REQ-035.
