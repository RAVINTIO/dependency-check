# Execution Plan - scala

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000048-scala
**Version:** 0.30.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-098-sbt-lockfiles.md](requirements/req-098-sbt-lockfiles.md) | `build.sbt.lock` parses into Maven package records |
| [req-099-scala-checks.md](requirements/req-099-scala-checks.md) | OSV, hash, and SBOM results for Scala packages |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-105 | Reliability | Stability | Every 0.29.0 form keeps its packages and flags | The existing suite passes |
| NFR-106 | Security | Fail closed | Text that is not JSON, or a `lockVersion` other than 1, raises a lockfile error | Test reads one |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/repos/{owner}/{repo}/contents/{path} | One lockfile or manifest, raw media type (consumed) | Lockfile read |
| POST | https://api.osv.dev/v1/querybatch | Advisory ids per package, with ecosystem `Maven` (consumed) | Scala checks |

## Data Model Summary

No field changes. Scala packages carry the existing `maven` ecosystem id. The data contract stays 1.17.0.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API: trees, lockfiles, manifests]
    CLI -->|HTTPS POST and GET| OSV[OSV API]
    CLI -->|HTTPS GET| NPM[npm registry and other feeds]
    CLI -->|read| SRC[local folder]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New lockfile name | `src/scanner/test/ecosystems.test.mjs:24` lists every name | U1 |
| New lockfile name | `src/scanner/test/scan.test.mjs` counts one search skip per name | U1 |
| New test file | `sbt-lock.test.mjs`. The root `npm test` glob picks it up | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/sbt-lock.mjs | new | U1 |
| src/scanner/lib/ecosystems.mjs | 3034522 | U1 |
| src/scanner/test/ecosystems.test.mjs | 3034522 | U1 |
| src/scanner/test/scan.test.mjs | 3034522 | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/sbt-lock.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/sbt-lock.test.mjs, src/scanner/test/ecosystems.test.mjs, src/scanner/test/scan.test.mjs | 1 | U2 reads its records | none |
| U2 | U1 | src/scanner/test/sbt-lock.test.mjs | 2 | Shares a test file with U1 | none |
| U3 living docs | U2 | docs/scala-packages.md, docs/checks.md, docs/architecture-overview.md, docs/decisions-index.md, README.md | 3 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-041 | The plugin keeps `lockVersion` 1 for this format | A later format raises a lockfile error until an adapter update |

## Open Questions

None.
