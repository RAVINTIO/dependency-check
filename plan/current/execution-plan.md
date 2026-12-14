# Execution Plan - github-actions

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000046-github-actions
**Version:** 0.28.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-094-workflow-actions.md](requirements/req-094-workflow-actions.md) | Workflow files parse into action records |
| [req-095-action-checks.md](requirements/req-095-action-checks.md) | OSV, pin, and SBOM results for actions |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-101 | Reliability | Stability | Every 0.27.0 form keeps its packages and flags | The existing suite passes |
| NFR-102 | Security | Fail closed | A `uses:` line with no `@ref` raises a lockfile error | Test reads one |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/repos/{owner}/{repo}/contents/{path} | One lockfile or workflow file, raw media type (consumed) | Lockfile read |
| POST | https://api.osv.dev/v1/querybatch | Advisory ids per package, now with ecosystem `GitHub Actions` and no version (consumed) | Action checks |

## Data Model Summary

The `ecosystem` field gains the value `actions`. The data contract moves to 1.16.0. The change is additive.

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
| New search pattern | `src/scanner/test/scan.test.mjs` counts one search skip per name or pattern | U1 |
| New search pattern | `src/scanner/test/lockfile-search.test.mjs`: none found that lists workflow paths | U1 |
| Versionless OSV query | `src/scanner/test/osv.test.mjs`: none found for a versionless adapter | U2 |
| New test file | `workflow-actions.test.mjs`. The root `npm test` glob picks it up | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/workflow-actions.mjs | new | U1 |
| src/scanner/lib/ecosystems.mjs | 826551b | U1 |
| src/scanner/lib/lockfile-search.mjs | 7f51957 | U1 |
| src/scanner/lib/scan.mjs | 7f51957 | U1 |
| src/scanner/lib/osv.mjs | 99339cc | U2 |
| src/scanner/lib/score.mjs | 1cd6db0 | U2 |
| src/scanner/lib/checks/known-vulnerability.mjs | b4e7d1d | U2 |
| src/scanner/test/scan.test.mjs | 826551b | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/workflow-actions.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/lib/lockfile-search.mjs, src/scanner/lib/scan.mjs, src/scanner/test/workflow-actions.test.mjs, src/scanner/test/scan.test.mjs | 1 | U2 reads its records | none |
| U2 | U1 | src/scanner/lib/osv.mjs, src/scanner/lib/score.mjs, src/scanner/lib/checks/known-vulnerability.mjs, src/scanner/test/workflow-actions.test.mjs | 2 | Shares a test file with U1 | none |
| U3 living docs | U2 | docs/github-actions.md, docs/checks.md, docs/architecture-overview.md, docs/decisions-index.md, README.md | 3 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-039 | OSV keeps answering version queries for this ecosystem with no advisory | None, as the scanner matches ranges itself |

## Open Questions

None.
