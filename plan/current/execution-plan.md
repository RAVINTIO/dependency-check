# Execution Plan - java-gradle

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000042-java-gradle
**Version:** 0.24.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-086-gradle-lockfiles.md](requirements/req-086-gradle-lockfiles.md) | `gradle.lockfile` parses into package records |
| [req-087-java-checks.md](requirements/req-087-java-checks.md) | OSV, hash, and SBOM results for Java packages |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-093 | Reliability | Stability | Every 0.23.0 form keeps its packages and flags | The existing suite passes |
| NFR-094 | Security | Fail closed | A line that is not `group:artifact:version=configurations` raises a lockfile error with its line | Test reads one |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/repos/{owner}/{repo}/contents/{path} | One lockfile or manifest, raw media type (consumed) | Lockfile read |
| POST | https://api.osv.dev/v1/querybatch | Advisory ids per package, now with ecosystem `Maven` (consumed) | Java checks |

## Data Model Summary

The `ecosystem` field gains the value `maven`. The data contract moves to 1.13.0. The change is additive.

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
| Maven purl split | `src/scanner/test/sbom.test.mjs` covers purls | U2 |
| New test file | `gradle-lock.test.mjs`. The root `npm test` glob picks it up | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/gradle-lock.mjs | new | U1 |
| src/scanner/lib/sbom.mjs | 99339cc | U2 |
| src/scanner/lib/ecosystems.mjs | 5a49e38 | U1 |
| src/scanner/test/ecosystems.test.mjs | 5a49e38 | U1 |
| src/scanner/test/scan.test.mjs | 5a49e38 | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/gradle-lock.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/gradle-lock.test.mjs, src/scanner/test/ecosystems.test.mjs, src/scanner/test/scan.test.mjs | 1 | U2 reads its records | none |
| U2 | U1 | src/scanner/lib/sbom.mjs, src/scanner/test/gradle-lock.test.mjs | 2 | Shares a test file with U1 | none |
| U3 living docs | U2 | docs/java-gradle.md, docs/checks.md, docs/architecture-overview.md, docs/decisions-index.md, README.md | 3 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-035 | A `test*` configuration marks a test-only classpath | A package reads dev by mistake |

## Open Questions

None.
