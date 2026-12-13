# Execution Plan - go

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000037-go
**Version:** 0.19.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-076-go-modules.md](requirements/req-076-go-modules.md) | `go.mod` and `go.sum` parse into module records |
| [req-077-go-checks.md](requirements/req-077-go-checks.md) | OSV, stdlib, hash, and SBOM results for Go |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-083 | Reliability | Stability | Every 0.18.0 npm and Python form keeps its packages and flags | The existing suite passes |
| NFR-084 | Security | Fail closed | An unknown `go.mod` directive raises a lockfile error with its line | Test reads one |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/repos/{owner}/{repo}/contents/{path} | One lockfile or manifest, raw media type (consumed) | Lockfile read |
| POST | https://api.osv.dev/v1/querybatch | Advisory ids per package, now with ecosystem `Go` (consumed) | Go checks |

## Data Model Summary

The `ecosystem` field gains the value `go`. The data contract moves to 1.8.0. The change is additive.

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
| Check serves Go | `ecosystems.test.mjs` reads each check's ecosystems list | none found |
| New test file | `go-mod.test.mjs`. The root `npm test` glob picks it up | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/go-mod.mjs | new | U1 |
| src/scanner/lib/ecosystems.mjs | 99339cc | U1 |
| src/scanner/lib/score.mjs | af8e875 | U2 |
| src/scanner/lib/checks/known-vulnerability.mjs | 99339cc | U2 |
| src/scanner/test/ecosystems.test.mjs | 99339cc | U1 |
| src/scanner/test/scan.test.mjs | 99339cc | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/go-mod.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/go-mod.test.mjs, src/scanner/test/ecosystems.test.mjs, src/scanner/test/scan.test.mjs | 1 | U2 reads its records | none |
| U2 | U1 | src/scanner/lib/score.mjs, src/scanner/lib/checks/known-vulnerability.mjs, src/scanner/test/go-mod.test.mjs | 2 | Shares a test file with U1 | none |
| U3 living docs | U2 | docs/go-modules.md, docs/checks.md, docs/architecture-overview.md, docs/decisions-index.md, README.md | 3 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-030 | A `go.mod` from Go 1.17 on lists the whole build graph | An older file misses indirect modules |

## Open Questions

None.
