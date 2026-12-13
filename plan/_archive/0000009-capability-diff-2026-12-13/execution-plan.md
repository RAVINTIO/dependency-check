# Execution Plan - capability-diff

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000009-capability-diff
**Version:** 0.10.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-048-tarball-capabilities.md](requirements/req-048-tarball-capabilities.md) | Find tarball capabilities and code size |
| [req-049-capability-rules.md](requirements/req-049-capability-rules.md) | Compare each recent release with its previous release |
| [req-050-capability-wiring.md](requirements/req-050-capability-wiring.md) | Add the check and the flag to every scan |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-049 | Performance | Downloads | 2 tarballs at most per version, once per run, 4 at once | Test counts fake fetch calls |
| NFR-050 | Performance | Memory | The cache keeps a summary, never contents | Test inspects the cache |
| NFR-051 | Security | Reason safety | Reasons carry constants only | Test with hostile names |
| NFR-052 | Usability | Noise | Network and filesystem use never warn alone | Test sums each rule against the threshold |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://registry.npmjs.org/{name} | Packument, read by the existing client (consumed) | Capability rules |
| GET | https://registry.npmjs.org/{name}/-/{file}-{version}.tgz | Tarball, read by the existing client (consumed) | Tarball capabilities |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`. The schema stays unchanged. Findings gain the check id `capability-diff`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| finding | scanner | checkId, severity, points, reason | one or more per package version |

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API: repos, lockfiles, source trees]
    CLI -->|HTTPS POST and GET| OSV[OSV API]
    CLI -->|HTTPS GET| EPSS[FIRST EPSS API]
    CLI -->|HTTPS GET| KEV[CISA KEV file on GitHub]
    CLI -->|HTTPS GET| TOP[npm-high-impact file on GitHub]
    CLI -->|HTTPS GET| NPM[npm registry: metadata, attestations, tarballs]
    CLI -->|HTTPS GET| DD[deps.dev API: Scorecards]
    CLI -->|write| R[scan report files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| The tarball client gains `summary()` and caches a summary | `src/scanner/test/tarball.test.mjs` cache tests | U1 |
| A default check that downloads tarballs | `src/scanner/test/scan.test.mjs` and `src/scanner/test/cli.test.mjs`. Fakes answer registry tarballs only for known names. | U3 |
| New test files | none found. `npm test` globs `src/scanner/test/**/*.test.mjs`. | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/tarball.mjs | ebb3ea5 | U1 |
| src/scanner/lib/capabilities.mjs | new | U1 |
| src/scanner/lib/checks/capability-diff.mjs | new | U2 |
| src/scanner/lib/checks/source-diff.mjs | ebb3ea5 | U2 |
| src/scanner/lib/scan.mjs | ebb3ea5 | U3 |
| src/scanner/bin/dependency-check.mjs | ebb3ea5 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/capabilities.mjs, src/scanner/lib/tarball.mjs, src/scanner/test/capabilities.test.mjs, src/scanner/test/tarball.test.mjs | 1 | Every later unit reads its summary shape | none |
| U2 | U1 | src/scanner/lib/checks/capability-diff.mjs, src/scanner/test/capability-diff.test.mjs | 2 | Reads the U1 summary shape | none |
| U3 | U2 | src/scanner/lib/scan.mjs, src/scanner/bin/dependency-check.mjs, src/scanner/test/scan.test.mjs, src/scanner/test/cli.test.mjs | 3 | Wires the check into the scan | none |
| U4 living docs | U3 | docs/release-checks.md or a capability doc, docs/usage.md, docs/architecture-overview.md, README.md, src/scanner/component.yml | 4 | Documents the wired scan | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-017 | Text patterns find most capability use in published JavaScript | Some added use goes unseen |

## Open Questions

None.
