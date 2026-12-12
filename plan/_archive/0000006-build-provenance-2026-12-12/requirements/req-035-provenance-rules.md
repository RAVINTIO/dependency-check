---
title: "Requirement: REQ-035 - provenance rules"
summary: "Score each registry package version by its provenance bundle and by provenance on earlier versions."
status: "active"
version: "0.6.0"
---
# Requirement: REQ-035 - provenance rules

**Feature:** 0000006-build-provenance
**Source:** US-033, US-034
**Priority:** must-have

## User Story

As a repo owner, I see a warn when a version lacks provenance that earlier versions had, so that I catch a stolen publish token.

## Functional Requirements
- `createBuildProvenanceCheck({ registry, attestations, root })` in `lib/checks/build-provenance.mjs` returns a check with the id `build-provenance`.
- The check skips every entry that the registry identity check skips, and every name or version the registry lacks.
- The check scores each version with the rules table in `design.md`.
- A version counts as attested when its packument entry has `dist.attestations` with an SLSA provenance predicate type.
- A drop needs a stable version and an earlier attested stable version of its release line. The line is the major, or the major and minor under 0.
- The subject must be the entry's purl, and its sha512 must equal the lockfile sha512, or the registry sha512 when the lockfile has none.
- The signer repo comes from the verifier. A bundle without one warns with 40 points.
- The statement repo and the repository field each compare with the signer repo, after normalising to `https://github.com/{owner}/{repo}` in lower case.
- A lookup failure gives a 0-point info finding that starts with `provenance lookup failed`.
- Reasons quote no bundle or registry text.

## Acceptance Criteria
- [ ] AC-1: Forgery
  - Given a bundle with another subject sha512, a bad signature, or a SAN repo that differs from the provenance repo
  - When the check runs
  - Then it gives `block` with 100, 100, and 80 points
- [ ] AC-2: Drop
  - Given an unattested version published after an attested version
  - When the check runs
  - Then it gives a `warn` finding worth 40 points, and an unattested package gets no finding
- [ ] AC-3: Verified
  - Given the real `sigstore@3.0.0` bundle and its lockfile entry
  - When the check runs
  - Then it gives one 0-point info finding, `npm provenance verified`

## Dependencies
- REQ-033 and REQ-034.
