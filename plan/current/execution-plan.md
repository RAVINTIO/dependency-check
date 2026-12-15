# Execution Plan - yarn-workspace-manifests

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000053-yarn-workspace-manifests
**Version:** 0.35.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-109-member-manifests.md](requirements/req-109-member-manifests.md) | Each workspace member joins the direct set and the dev roots |
| [req-110-safe-fallback.md](requirements/req-110-safe-fallback.md) | The scan keeps the old note when it cannot read every member |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-115 | Reliability | Stability | Every 0.34.0 form keeps its packages, findings, and decisions | The existing suite passes |
| NFR-116 | Performance | Bounded reads | At most 500 member manifests per lockfile | Test reads 501 |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/repos/{owner}/{repo}/contents/{path} | One lockfile or manifest, raw media type (consumed) | Member read |

## Data Model Summary

No schema change. Workspace member dependencies gain `direct: true`, and dev-only packages gain `dev: true`. The data contract stays 1.20.0.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API: trees, lockfiles, manifests]
    CLI -->|read| SRC[local folder]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Manifest gains fields | `src/scanner/test/manifest.test.mjs:15` and `:20` compare the whole manifest | U1 |
| Walk result gains a field | `src/scanner/test/lockfile-search.test.mjs` compares walk results. Checked in U2 | U2 |
| New test file | `workspaces.test.mjs`. The root `npm test` glob picks it up | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/workspaces.mjs | new | U1 |
| src/scanner/lib/manifest.mjs | 8cfab1c | U1 |
| src/scanner/lib/lockfile-search.mjs | 8cfab1c | U2 |
| src/scanner/lib/scan.mjs | 8cfab1c | U2 |
| src/scanner/test/manifest.test.mjs | 8cfab1c | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/workspaces.mjs, src/scanner/lib/manifest.mjs, src/scanner/test/workspaces.test.mjs, src/scanner/test/manifest.test.mjs | 1 | U2 calls its functions | none |
| U2 | U1 | src/scanner/lib/lockfile-search.mjs, src/scanner/lib/scan.mjs, src/scanner/test/workspaces.test.mjs | 2 | Shares a test file with U1 | none |
| U3 living docs | U2 | docs/lockfile-forms.md, docs/architecture-overview.md, docs/decisions-index.md | 3 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-046 | Members sit in folders below the lockfile | The old note stays |

## Open Questions

None.
