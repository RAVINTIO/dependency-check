# Execution Plan - live-fixture-verification

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000088-live-fixture-verification
**Version:** 0.68.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-150-live-fixture-verification.md](requirements/req-150-live-fixture-verification.md) | Live Go fixtures and a replay test |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-182 | Reliability | Offline suite | The replay test sends no network read | The fake fetch throws on any unknown URL |
| NFR-183 | Maintainability | Small fixtures | Each fixture keeps only the fields the client reads | Test that checks the field set |

## API Summary

The scanner exposes no HTTP API.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `https://api.deps.dev/v3/systems/go/packages/{name}` | Go versions (consumed by the recorder) | Live fixtures |
| GET | `https://api.deps.dev/v3/projects/{id}` | Project stars and forks (consumed by the recorder) | Live fixtures |

## Data Model Summary

No change to the report. A new fixture file.

## Component Interactions

```mermaid
flowchart LR
    R[record-go.mjs] -->|GET| D[api.deps.dev]
    R -->|write| F[go-depsdev.json]
    T[live-fixtures.test.mjs] -->|replay| C[Go stats client]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `live-fixtures.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/registry-data.mjs | 84d10d7 | U1 |
| src/scanner/test/fixtures/live/record-go.mjs | new | U1 |
| src/scanner/test/live-fixtures.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/test/fixtures/live/record-go.mjs, src/scanner/test/fixtures/live/go-depsdev.json, src/scanner/test/live-fixtures.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/go-modules.md, docs/swift-packages.md, docs/decisions-index.md, docs/architecture-overview.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-079 | deps.dev keeps the fields the client reads | A recorder rerun shows the change |

## Open Questions

None.
