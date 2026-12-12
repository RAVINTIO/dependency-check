---
title: "Requirement: REQ-034 - Sigstore verify"
summary: "Verify a Sigstore bundle's signature, certificate chain, log timestamp, and subject with node:crypto."
status: "active"
version: "0.6.0"
---
# Requirement: REQ-034 - Sigstore verify

**Feature:** 0000006-build-provenance
**Source:** US-033
**Priority:** must-have

## User Story

As a repo owner, I see a block when a bundle's signature or hash fails, so that I catch a forged build claim.

## Functional Requirements
- `lib/trust-root.mjs` holds the Fulcio authorities and Rekor keys from Sigstore's public `trusted_root.json`, with each validity window and the source commit.
- `verifyBundle(bundle, { root })` in `lib/sigstore.mjs` returns `{ status, statement, repo }`. The status is one of these:
  - `ok`
  - `signature`, when the DSSE signature fails with the leaf certificate key
  - `trust`, when a trust step fails
  - `malformed`, when a field is missing or will not parse
- The trust steps are:
  - the leaf chains to a Fulcio authority valid at the log time
  - the Rekor signed entry timestamp verifies with a known log key
  - the log body's payload hash equals the SHA-256 of the payload, and its signature and certificate equal the bundle's
  - the leaf is valid at the log time
- The verifier reads the leaf from `certificate` or `x509CertificateChain`, and log bodies of kind `intoto` or `dsse`.
- `repo` is the Fulcio source repository extension in lower case. It is `null` unless the issuer extension names GitHub Actions.
- A log entry with no signed entry timestamp gives `trust`.
- The verifier never throws. Any thrown error maps to `malformed`.

## Acceptance Criteria
- [ ] AC-1: Real bundle
  - Given the real `sigstore@3.0.0` provenance bundle
  - When `verifyBundle` runs
  - Then the status is `ok` and `repo` is `https://github.com/sigstore/sigstore-js`
- [ ] AC-2: Forged signature or payload
  - Given that bundle with 1 changed payload byte or 1 changed signature byte
  - When `verifyBundle` runs
  - Then the status is `signature`
- [ ] AC-3: Untrusted
  - Given a bundle signed by a self-made certificate, or a changed timestamp
  - When `verifyBundle` runs
  - Then the status is `trust`

## Dependencies
- None.
