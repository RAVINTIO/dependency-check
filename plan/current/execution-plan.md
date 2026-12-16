# Execution Plan - go-swift-reputation

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000081-go-swift-reputation
**Version:** 0.61.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-143-go-swift-reputation.md](requirements/req-143-go-swift-reputation.md) | Go and Swift packages take a reputation check from repo stars and forks |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-167 | Performance | Young only | Project reads only for Go packages first published in the last 365 days | Test that counts requests |
| NFR-168 | Reliability | Stability | Every 0.60.0 form keeps its packages, findings, and decisions | The existing suite passes |

## API Summary

The scanner exposes no HTTP API.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `https://api.deps.dev/v3/systems/go/packages/{name}` | Go publish times (consumed) | Go and Swift reputation |
| GET | `https://api.deps.dev/v3/projects/{project}` | Repo stars and forks (consumed) | Go and Swift reputation |
| GET | `https://api.github.com/repos/{owner}/{repo}` | Swift repo age, stars, and forks (consumed) | Go and Swift reputation |

## Data Model Summary

No schema change. Go and Swift records gain reputation findings.

## Component Interactions

```mermaid
flowchart LR
    R[reputation check] --> G[Go stats client]
    R --> S[Swift stats client]
    G -->|GET| D[deps.dev]
    S -->|GET| H[GitHub API]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Reputation serves Go and Swift | `ecosystems.test.mjs` checks each list against its check. Scan tests with Go or Swift fixtures may gain reads | U1 |
| New test file | `go-swift-reputation.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/registry-data.mjs | 5ed2fe5 | U1 |
| src/scanner/lib/ecosystems.mjs | 5ed2fe5 | U1 |
| src/scanner/lib/scan.mjs | 5ed2fe5 | U1 |
| src/scanner/lib/checks/reputation.mjs | 4787cb3 | U1 |
| src/scanner/test/go-swift-reputation.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/registry-data.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/lib/scan.mjs, src/scanner/lib/checks/reputation.mjs, src/scanner/test/go-swift-reputation.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/go-modules.md, docs/swift-packages.md, docs/reputation-checks.md, docs/checks.md, docs/decisions-index.md, docs/usage.md, docs/architecture-overview.md, docs/lockfile-forms.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-072 | deps.dev keeps `starsCount` and `forksCount` in its project record | A Go package gets no finding |

## Open Questions

None.
