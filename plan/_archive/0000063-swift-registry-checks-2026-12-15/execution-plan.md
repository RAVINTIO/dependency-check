# Execution Plan - swift-registry-checks

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000063-swift-registry-checks
**Version:** 0.47.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-128-swift-checks.md](requirements/req-128-swift-checks.md) | The licence and maintenance checks serve Swift pins |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-139 | Performance | Reads | At most one deps.dev project read per GitHub repo per scan, across both checks | Test counts fetch calls |
| NFR-140 | Reliability | Stability | Every 0.46.0 form keeps its packages, findings, decisions, and notes | The existing suite passes |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.deps.dev/v3/projects/{github.com/owner/repo} | deps.dev project data (consumed) | Swift checks |

## Data Model Summary

No schema change. Swift packages gain findings of existing kinds. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| DD[deps.dev project and Scorecard]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Checks gain Swift | `src/scanner/test/ecosystems.test.mjs:65` names the list, which keeps its name. No edit | U1 |
| Project records gain `license` | `src/scanner/test/depsdev.test.mjs:98`, `:129`, `:214`, `:228`, `:238` compare whole records. Their fixtures hold no licence, and the field appears only when present. No edit | U1 |
| New test file | `swift-registry.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/scan.mjs | 1c141c0 | U1 |
| src/scanner/lib/ecosystems.mjs | 1c141c0 | U1 |
| src/scanner/lib/depsdev.mjs | e96a373 | U1 |
| src/scanner/lib/swift-info.mjs | new | U1 |
| src/scanner/test/swift-registry.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/scan.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/lib/depsdev.mjs, src/scanner/lib/swift-info.mjs, src/scanner/test/swift-registry.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/swift-packages.md, docs/checks.md, docs/licence-checks.md, docs/maintenance-checks.md, docs/architecture-overview.md, docs/decisions-index.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-058 | The repo head licence matches the pinned version | A tier may differ |

## Open Questions

None.
