# Execution Plan - stackage-snapshot-read

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000069-stackage-snapshot-read
**Version:** 0.34.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-107-snapshot-records.md](requirements/req-107-snapshot-records.md) | Direct names from `package.yaml` give records at their snapshot versions |
| [req-108-verified-snapshot.md](requirements/req-108-verified-snapshot.md) | The scan reads a snapshot only from the Stackage repo, with a matching size and hash |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-113 | Reliability | Stability | Every 0.33.0 form keeps its packages, findings, and decisions | The existing suite passes |
| NFR-114 | Security | Integrity | A snapshot whose size or SHA-256 differs from the lockfile gives no record | Test reads one |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/repos/{owner}/{repo}/contents/{path} | One lockfile or manifest, raw media type (consumed) | Lockfile read |
| GET | https://raw.githubusercontent.com/commercialhaskell/stackage-snapshots/master/{path} | One Stackage snapshot (consumed) | Snapshot read |

## Data Model Summary

No schema change. Stack records gain `direct: true` and depth 1 where `package.yaml` names them. The data contract stays 1.20.0.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API: trees, lockfiles, manifests]
    CLI -->|HTTPS GET| RAW[raw.githubusercontent.com: Stackage snapshots]
    CLI -->|HTTPS GET| OSV[OSV and other feeds]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Stack lockfile gains a companion | `src/scanner/test/hackage-lock.test.mjs` asserts `manifestFor` gives null for both Haskell files | U1 |
| Stack note text changes | `src/scanner/test/hackage-lock.test.mjs` matches `/snapshot/` in the note | U1 |
| New test file | `stackage.test.mjs`. The root `npm test` glob picks it up | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/stackage.mjs | new | U1 |
| src/scanner/lib/hackage-lock.mjs | 18f3e3f | U1 |
| src/scanner/lib/ecosystems.mjs | 18f3e3f | U1 |
| src/scanner/lib/scan.mjs | 18f3e3f | U2 |
| src/scanner/test/hackage-lock.test.mjs | 18f3e3f | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/stackage.mjs, src/scanner/lib/hackage-lock.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/stackage.test.mjs, src/scanner/test/hackage-lock.test.mjs | 1 | U2 feeds its parse | none |
| U2 | U1 | src/scanner/lib/scan.mjs, src/scanner/test/stackage.test.mjs | 2 | Shares a test file with U1 | none |
| U3 living docs | U2 | docs/haskell-packages.md, docs/architecture-overview.md, docs/decisions-index.md, docs/usage.md, docs/component-registry.md, docs/dependency-graph.md, docs/lockfile-forms.md | 3 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-045 | Stack projects keep `package.yaml` beside `stack.yaml.lock` | Only extra-deps give records |

## Open Questions

None.
