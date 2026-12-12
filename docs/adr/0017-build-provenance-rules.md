---
title: "ADR 0017: Build provenance rules"
summary: "How the scanner verifies npm provenance with an embedded Sigstore trust root, and flags a version that drops it."
status: "proposed"
component: "scanner"
version: "0.6.0"
---
# ADR-0017 - Build provenance rules

**Feature:** 0000006-build-provenance
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-12T15:15:06Z

## Context

npm provenance is a Sigstore-signed claim that a GitHub workflow built a version from a named repo and commit. The north star asks the scanner to check it. A version without provenance, after versions with it, suggests a publish from a stolen token. The scanner has zero dependencies, so the Sigstore JavaScript client is not an option.

## Decision

- Only registry-host entries that the registry identity check scores get this check.
- The packument marks each attested version, so a version without the mark sends no call.
- For an attested version, the scanner fetches `/-/npm/v1/attestations/{name}@{version}` and reads the SLSA provenance bundle. It ignores the npm publish attestation.
- The verifier uses node:crypto and an embedded copy of Sigstore's public trust root. It checks these steps:
  - the DSSE signature with the leaf certificate key
  - the leaf chain to a Fulcio authority, and the leaf validity at the log time
  - the Rekor signed entry timestamp
  - the log body's payload hash, signature, and certificate against the bundle
- The signer repo comes from the leaf's Fulcio source repository extension. It counts only when the issuer extension names GitHub Actions.
- The SAN names the workflow file, which a reusable workflow keeps in another repo, so the rules never read it.
- The rules then compare the in-toto subject purl and sha512 with the lockfile entry, and the signer repo with the statement's repo.
- The sha512 comes from the lockfile, or from the registry if the lockfile has none. With neither, the rules compare the purl only.
- The rules apply in a fixed order, and the first match gives the one finding:
  1. unreadable bundle
  2. signature
  3. subject
  4. trust steps
  5. GitHub Actions signer repo
  6. statement repo
  7. repository field
- A bundle that the registry marks but the endpoint lacks or that does not parse warns with 40 points.
- A failed signature or subject blocks with 100 points. A statement repo that differs from the signer repo blocks with 80.
- A failed trust step warns with 40 points, so a key rotation cannot block every new package. A log entry with no signed entry timestamp, such as one from Rekor v2, fails this step.
- A bundle with no GitHub Actions signer repo warns with 40 points and never counts as verified.
- A signer repo that differs from a GitHub repo in the version's repository field warns with 40 points.
- An unattested stable version warns with 40 points when an earlier stable version of its release line has provenance. A release line is the major, or the major and minor under 0.
- Prereleases and backports on another major never count, as they often come from another workflow. An unattested package gets no finding.
- A verified bundle gives a 0-point info finding. A lookup failure gives a 0-point info finding and stops further calls, as ADR-0011 sets.
- Reasons carry constants, status numbers, and error names only.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| The `sigstore` npm package | Full, maintained verifier | Adds 20 or more dependencies | ADR-0002 keeps zero dependencies |
| Trust the registry's mark alone | No crypto, no extra call | A mark proves nothing about the tarball | The north star asks for verification |
| Fetch the trust root at run time | Follows key rotation | Trusts a file without TUF checks | An embedded root is pinned and reviewable |
| Verify Merkle inclusion proofs | Stronger log proof | More code, and Rekor v2 changes the format | The signed entry timestamp proves the log entry |
| Block a trust gap | Stops an unknown signer | A key rotation blocks every new package | A warn asks for review |
| Warn on any unattested version | Pushes owners to provenance | Most packages have none, so most scans warn | Only a drop is a signal |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Adds the attestation client, the Sigstore verifier, the trust root, and the `build-provenance` check. The registry slim cache gains 2 fields. |

## Consequences

**Positive:**
- A forged or mismatched provenance claim blocks, and a dropped attestation warns.

**Negative:**
- Each attested version costs one registry call.

**Risks:**
- A Sigstore key rotation makes later bundles warn until the root updates (R-041).

## Related ADRs

- ADR-0002 - rules out the Sigstore client package
- ADR-0011 - applies the run-wide failure rule to attestation calls
- ADR-0015 - shares the registry client and its skip rules
