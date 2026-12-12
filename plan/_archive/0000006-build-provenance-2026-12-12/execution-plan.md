# Execution Plan - build-provenance

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000006-build-provenance
**Version:** 0.6.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-033-attestation-client.md](requirements/req-033-attestation-client.md) | Fetch each attested version's bundles once per run |
| [req-034-sigstore-verify.md](requirements/req-034-sigstore-verify.md) | Verify a bundle with node:crypto and the embedded root |
| [req-035-provenance-rules.md](requirements/req-035-provenance-rules.md) | Score each version by its bundle and by earlier versions |
| [req-036-provenance-wiring.md](requirements/req-036-provenance-wiring.md) | Add the slim cache fields and the check to every scan |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-033 | Performance | Attestation call count | 1 per attested name and version, at most 8 at once | Test counts fake fetch calls |
| NFR-034 | Security | Token isolation | No `Authorization` header on any attestation call | Test inspects every request |
| NFR-035 | Security | Body size | A body over 5 MB fails without a full read | Test with an oversized stream |
| NFR-036 | Performance | Verify speed | 100 bundles verify in under 2 seconds | `node:test` timing test |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://registry.npmjs.org/-/npm/v1/attestations/{name}@{version} | Sigstore bundles for one version (consumed) | Attestation lookup |
| GET | https://registry.npmjs.org/{name} | Provenance marks, shared client (consumed) | Provenance drop |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`. The schema stays unchanged. Findings gain the check id `build-provenance`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| finding | scanner | checkId, severity, points, reason | one or more per package version |

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API]
    CLI -->|HTTPS POST and GET| OSV[OSV API]
    CLI -->|HTTPS GET| EPSS[FIRST EPSS API]
    CLI -->|HTTPS GET| KEV[CISA KEV file on GitHub]
    CLI -->|HTTPS GET| TOP[npm-high-impact file on GitHub]
    CLI -->|HTTPS GET| NPM[npm registry and attestations]
    CLI -->|write| R[scan report files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Slim cache change: 2 fields per version | `src/scanner/test/registry.test.mjs` slim cache tests | U4 |
| Fixture shape change: the fakes must answer the attestations path | `src/scanner/test/fixtures/cli/fake-github.mjs` | U4 |
| Call change: none, as the fake packuments carry no attestation mark | `src/scanner/test/scan.test.mjs`, `src/scanner/test/cli.test.mjs` call counts | U4 |
| New test file | none found. `npm test` globs `src/scanner/test/**/*.test.mjs`. | U1, U2, U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/attestations.mjs | new | U1 |
| src/scanner/lib/registry.mjs | 227a22d | U1, U4 |
| src/scanner/lib/body.mjs | 227a22d | U1 |
| src/scanner/lib/sigstore.mjs | new | U2 |
| src/scanner/lib/trust-root.mjs | new | U2 |
| src/scanner/lib/checks/build-provenance.mjs | new | U3 |
| src/scanner/lib/checks/registry-identity.mjs | 227a22d | U3 |
| src/scanner/lib/scan.mjs | 227a22d | U4 |
| src/scanner/test/fixtures/cli/fake-github.mjs | 227a22d | U4 |
| docs/checks.md | 227a22d | U5 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/attestations.mjs, src/scanner/test/attestations.test.mjs | 1 | none | none |
| U2 | none | src/scanner/lib/sigstore.mjs, src/scanner/lib/trust-root.mjs, src/scanner/test/sigstore.test.mjs, src/scanner/test/fixtures/sigstore/ | 1 | none | none |
| U3 | none | src/scanner/lib/checks/build-provenance.mjs, src/scanner/test/build-provenance.test.mjs | 1 | none | U2 fixture, read only |
| U4 | U1, U2, U3 | src/scanner/lib/registry.mjs, src/scanner/lib/scan.mjs, src/scanner/test/fixtures/cli/fake-github.mjs, src/scanner/test/registry.test.mjs, src/scanner/test/scan.test.mjs | 2 | Wires the batch 1 modules into the scan | none |
| U5 living docs | U4 | docs/checks.md, docs/usage.md, docs/architecture-overview.md, docs/dependency-graph.md, docs/component-registry.md, README.md, src/scanner/component.yml | 3 | Documents the wired scan | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-013 | Fulcio and Rekor keep the keys in the embedded trust root | New bundles warn with 40 points until the root updates |

## Open Questions

None.
