# Execution Plan - action-commit-lookup

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000065-action-commit-lookup
**Version:** 0.38.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-115-tag-versions.md](requirements/req-115-tag-versions.md) | Each commit pin reads the highest version tag on its commit |
| [req-116-comment-check.md](requirements/req-116-comment-check.md) | A wrong comment gives way, and a failed read keeps the version |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-121 | Reliability | Stability | Every 0.37.0 form keeps its packages, findings, and decisions | The existing suite passes |
| NFR-122 | Performance | Bounded reads | One ref read per action repo per scan, at most 5,000,000 bytes | Test counts fetches |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://github.com/{owner}/{repo}.git/info/refs?service=git-upload-pack | Ref advertisement of an action repo (consumed) | Tag versions |

## Data Model Summary

No schema change. Commit pins gain tag versions, and the workflow entry may carry a note. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[github.com: ref advertisement]
    CLI -->|read| WF[workflow files]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Records gain commit and comment fields | `src/scanner/test/workflow-actions.test.mjs:38` maps name and version only. No edit | U1 |
| Scan reads refs for commit pins | `src/scanner/test/scan.test.mjs` holds no commit pin. none found | U2 |
| New test file | `action-tags.test.mjs`. The root `npm test` glob picks it up | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/action-tags.mjs | new | U1 |
| src/scanner/lib/workflow-actions.mjs | 7a91c71 | U1 |
| src/scanner/lib/ecosystems.mjs | b756d6e | U2 |
| src/scanner/lib/scan.mjs | 7a91c71 | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/action-tags.mjs, src/scanner/lib/workflow-actions.mjs, src/scanner/test/action-tags.test.mjs | 1 | U2 calls its functions | none |
| U2 | U1 | src/scanner/lib/ecosystems.mjs, src/scanner/lib/scan.mjs, src/scanner/test/action-tags.test.mjs | 2 | Shares a test file with U1 | none |
| U3 living docs | U2 | docs/github-actions.md, docs/architecture-overview.md, docs/decisions-index.md | 3 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-049 | The highest tag on a commit names the release | An advisory range may match a near release |

## Open Questions

None.
