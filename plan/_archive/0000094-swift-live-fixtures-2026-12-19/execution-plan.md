# Execution Plan - swift-live-fixtures

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000094-swift-live-fixtures
**Version:** 0.72.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-155-swift-live-fixtures.md](requirements/req-155-swift-live-fixtures.md) | Swift deps.dev fallback and live replay |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-191 | Reliability | Stability | A GitHub read that works gives the same result as in 0.71.0 | The existing suite passes |
| NFR-192 | Performance | Request cost | No deps.dev read while GitHub answers | Test that counts requests |

## API Summary

The scanner exposes no HTTP API.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `https://api.deps.dev/v3/systems/go/packages/{repo}` | Publish times (consumed) | Swift live fixtures |
| GET | `https://api.deps.dev/v3/projects/{repo}` | Stars and forks (consumed) | Swift live fixtures |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    S[Swift stats client] -->|first| G[api.github.com]
    S -->|on a thrown read| D[api.deps.dev]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Swift client fallback | `swift-registry.test.mjs` throws on a GitHub read and expects the error to stand | U1 |
| Scan decisions | `scan.test.mjs` Swift fixtures read GitHub through a fake fetch | U1 |
| New test file | `swift-live-fixtures.test.mjs`. The root `npm test` glob picks it up | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/registry-data.mjs | 1807296 | U1 |
| src/scanner/test/swift-registry.test.mjs | 1807296 | U1 |
| src/scanner/test/fixtures/live/record-swift.mjs | new | U2 |
| src/scanner/test/fixtures/live/swift-depsdev.json | new | U2 |
| src/scanner/test/swift-live-fixtures.test.mjs | new | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/registry-data.mjs, src/scanner/test/swift-registry.test.mjs | 1 | U2 replays through the U1 client | none |
| U2 | U1 | src/scanner/test/fixtures/live/record-swift.mjs, src/scanner/test/fixtures/live/swift-depsdev.json, src/scanner/test/swift-live-fixtures.test.mjs | 2 | Needs the U1 fallback | none |
| U3 living docs | U2 | docs/swift-packages.md, docs/reputation-checks.md, docs/decisions-index.md, docs/architecture-overview.md | 3 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-083 | deps.dev keeps Go module records for Swift repos on GitHub | The GitHub error stands |

## Open Questions

None.
