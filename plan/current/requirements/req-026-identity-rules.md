---
title: "Requirement: REQ-026 - identity rules"
summary: "Block a lockfile entry that the registry lacks, or whose hash or tarball URL differs."
status: "active"
version: "0.4.0"
---
# Requirement: REQ-026 - identity rules

**Feature:** 0000004-registry-identity
**Source:** US-027
**Priority:** must-have

## User Story

As a repo owner, I see a block for a missing or forged entry, so that it stops.

## Functional Requirements
- The `registry-identity` check in `lib/checks/registry-identity.mjs` reads the packument for each package version.
- An unscoped name the registry does not know gives a `block` finding worth 80 points. A scoped name gives a 0-point info finding, as it may be private.
- Two lockfile copies of one version with different hashes or URLs give a `block` finding worth 100 points.
- A packument with no versions, or a version it does not list, gives a `block` finding worth 80 points.
- For each SRI algorithm in both the lockfile `integrity` and the registry `dist.integrity`, the digests must match. The registry `dist.shasum` counts as a `sha1` digest.
- A digest that differs gives a `block` finding worth 100 points. No shared algorithm gives a 0-point info finding.
- A `resolved` URL on the npm registry host must end in `/{name}/-/{base}-{version}.tgz`. Here `{base}` is the name after any scope. Another path gives a `block` finding worth 80 points.
- A `resolved` URL with `http:` on the npm registry host gives a `warn` finding worth 20 points.
- Git, `file:`, `link:`, and bundled entries get a 0-point info finding and send no request.
- A `resolved` URL on any other host, or no `resolved` URL, gets a 0-point info finding and sends no request.
- A registry failure gives a 0-point info finding that names the error, never the URL.

## Acceptance Criteria
- [ ] AC-1: Missing entry
  - Given the registry lacks the name, or lists other versions only
  - When the check runs
  - Then it returns a `block` finding worth 80 points
- [ ] AC-2: Hash mismatch
  - Given a `sha512` digest in the lockfile that differs from the registry
  - When the check runs
  - Then it returns a `block` finding worth 100 points
- [ ] AC-3: Tarball URL mismatch
  - Given a `resolved` URL that names another package
  - When the check runs
  - Then it returns a `block` finding worth 80 points
## Dependencies
- REQ-025.
