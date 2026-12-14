# Execution Plan - java-maven

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000043-java-maven
**Version:** 0.25.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-088-maven-resolver.md](requirements/req-088-maven-resolver.md) | The resolver tree parses into package records |
| [req-089-resolver-skips.md](requirements/req-089-resolver-skips.md) | Each unresolved root `pom.xml` gets a skip |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-095 | Reliability | Stability | Every 0.24.0 form keeps its packages and flags | The existing suite passes |
| NFR-096 | Security | Fail closed | A resolver that fails or runs past its time limit gives a skip with a reason | Test reads one |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/repos/{owner}/{repo}/contents/{path} | One lockfile or manifest, raw media type (consumed) | Lockfile read |
| POST | https://api.osv.dev/v1/querybatch | Advisory ids per package, with ecosystem `Maven` (consumed) | Maven resolver |

## Data Model Summary

The `ecosystem` field keeps its values. A lockfile entry can name `pom.xml`. The data contract stays at 1.13.0. The change is additive.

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
| New CLI flag | `src/scanner/test/cli.test.mjs` parses options | U2 |
| New test file | `maven-tree.test.mjs`. The root `npm test` glob picks it up | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/maven-tree.mjs | new | U1 |
| src/scanner/lib/scan.mjs | 99339cc | U2 |
| src/scanner/bin/dependency-check.mjs | 07484fc | U2 |
| src/scanner/lib/ecosystems.mjs | b745479 | U1 |
| src/scanner/test/ecosystems.test.mjs | b745479 | U1 |
| src/scanner/test/scan.test.mjs | b745479 | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/maven-tree.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/maven-tree.test.mjs, src/scanner/test/ecosystems.test.mjs, src/scanner/test/scan.test.mjs | 1 | U2 reads its records | none |
| U2 | U1 | src/scanner/lib/scan.mjs, src/scanner/bin/dependency-check.mjs, src/scanner/test/maven-tree.test.mjs | 2 | Shares a test file with U1 | none |
| U3 living docs | U2 | docs/java-maven.md, docs/checks.md, docs/architecture-overview.md, docs/decisions-index.md, README.md | 3 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-036 | The root `pom.xml` lists every module | A module outside the reactor goes unscanned |

## Open Questions

None.
