---
title: "Feature Brief - build-provenance"
summary: "Verify npm provenance for each registry package against its Sigstore signature, the lockfile hash, and the source repo, and flag a version that drops it."
status: "approved"
version: "0.6.0"
---
# Feature Brief - build-provenance

**Feature ID:** 0000006-build-provenance

## Business Goal

npm provenance proves that a GitHub workflow in a named repo built the tarball. An attacker who steals a publish token can publish a version without it. A forged or mismatched attestation also hides a tampered tarball. This row verifies each attestation and flags a version that drops it.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Attestation lookup | As a repo owner, I get each attested version's bundle once per scan, so that the scanner can verify it | must-have | 1 |
| Bundle verification | As a repo owner, I see a block when a bundle's signature or hash fails, so that I catch a forged build claim | must-have | 1 |
| Provenance drop | As a repo owner, I see a warn when a version lacks provenance that earlier versions had, so that I catch a stolen publish token | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All three | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Adds the attestation client, the Sigstore verifier, and the `build-provenance` check |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | npm registry | HTTPS | `GET /-/npm/v1/attestations/{name}@{version}` |
| scanner | npm registry | HTTPS | `GET /{name}`, shared with the registry identity check |

## Stack

| Concern | Decision |
|---------|----------|
| Language | JavaScript (ESM) with JSDoc types |
| Runtime | Node.js 22 |
| Framework | none |
| Frontend | none |
| Database | none |
| ORM | none |
| Testing | `node:test` |
| IaC | none |
| Cloud | none |
| Compute | local CLI |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- An attestation client that fetches each attested version once per run.
- A Sigstore verifier for the SLSA provenance bundle, with node:crypto and an embedded trust root.
- Rules for the subject, the signature, the trust chain, the source repo, and a dropped attestation.

### Out of Scope
- The npm publish attestation, which npm signs with its own key.
- Merkle inclusion proofs and RFC 3161 timestamps. The signed entry timestamp covers the log.
- Trust root refresh through TUF.

### Deferred
- The tarball-to-source file diff, in row 0000033-source-diff.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Call count | One attestation call per attested name and version, at most 8 at once | Test counts fake fetch calls |
| Token isolation | No `Authorization` header on any attestation call | Test inspects every request |
| Size | A body over 5 MB fails without a full read | Test with an oversized stream |
| Speed | 100 bundles verify in under 2 seconds | `node:test` timing test |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).
- The GitHub token never goes to the registry.
- Reasons quote no text from a bundle or the registry.

### Assumptions
- Fulcio and Rekor keep the keys in the embedded trust root. Impact if wrong: new bundles warn with 40 points until the root updates.

## Scenario Paths

**Happy path:**

> The owner runs a scan. The scanner fetches each attested version's bundle once and verifies it. A verified bundle gives an info finding.

**First-run path:**

> The caches start empty in every run. The trust root ships in the code.

**Error / sad path:**

> An attestation lookup fails. Each attested version gets one info finding, and the scan goes on.

**Cross-session continuity:**

> Bundles live in memory only. A rerun repeats the lookups.

## Acceptance Criteria

- [ ] AC-1: The client fetches each attested name and version once, with at most 8 calls at once.
- [ ] AC-2: A bundle whose subject purl or sha512 differs from the lockfile entry gives a `block` finding worth 100 points.
- [ ] AC-3: A bundle whose DSSE signature fails gives a `block` finding worth 100 points.
- [ ] AC-4: A bundle that does not chain to the embedded trust root gives a `warn` finding worth 40 points.
- [ ] AC-5: A version without provenance, after an earlier version with it, gives a `warn` finding worth 40 points.
- [ ] AC-6: A verified bundle gives one 0-point info finding, and a package that never had provenance gets no finding.
- [ ] AC-7: A lookup failure adds one 0-point info finding per attested version, and the scan goes on.
