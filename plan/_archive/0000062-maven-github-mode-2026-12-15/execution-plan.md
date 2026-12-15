# Execution Plan - maven-github-mode

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000062-maven-github-mode
**Version:** 0.39.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-117-archive-resolve.md](requirements/req-117-archive-resolve.md) | A GitHub-mode root `pom.xml` resolves from the repo archive |
| [req-118-safe-extract.md](requirements/req-118-safe-extract.md) | Archive writes stay in a scratch folder that the scan removes |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-123 | Reliability | Stability | Every 0.38.0 form keeps its packages, findings, and decisions | The existing suite passes |
| NFR-124 | Security | Containment | No archive entry writes outside the scratch folder, and the scan removes the folder | Test reads a crafted archive |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/repos/{owner}/{repo}/tarball | Repo archive of the default branch (consumed) | Archive resolve |

## Data Model Summary

No schema change. GitHub-mode Maven lockfiles gain records in place of skips. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API: tarball]
    CLI -->|write| TMP[scratch folder]
    CLI -->|execFile| MVN[local mvn]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Archive client gains `extract` | `src/scanner/test/repo-archive.test.mjs` tests `imports` only. No edit | U1 |
| GitHub-mode pom reason changes | `src/scanner/test/scan.test.mjs:1801` expects the old reason. The first grep missed it, as a truncated listing hid the line | U2 |
| New test file | `maven-github.test.mjs`. The root `npm test` glob picks it up | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/repo-archive.mjs | 45068fc | U1 |
| src/scanner/lib/scan.mjs | 9463519 | U2 |
| src/scanner/test/maven-github.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/repo-archive.mjs, src/scanner/test/maven-github.test.mjs | 1 | U2 calls `extract` | none |
| U2 | U1 | src/scanner/lib/scan.mjs, src/scanner/test/maven-github.test.mjs | 2 | Shares a test file with U1 | none |
| U3 living docs | U2 | docs/java-maven.md, docs/architecture-overview.md, docs/decisions-index.md | 3 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-050 | The archive holds the default branch | The resolved tree differs from the tree paths |

## Open Questions

None.
