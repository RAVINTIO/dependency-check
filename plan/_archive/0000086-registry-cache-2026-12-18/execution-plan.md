# Execution Plan - registry-cache

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000086-registry-cache
**Version:** 0.66.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-148-registry-cache.md](requirements/req-148-registry-cache.md) | One-hour disk cache for tokenless GET reads |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-177 | Performance | Fewer reads | A second scan within the hour sends no cached GET again | Test that counts requests |
| NFR-178 | Security | Private files | Folder mode 0700, entry mode 0600 | Test |
| NFR-179 | Reliability | Stability | Every 0.65.0 report keeps its packages and decisions | The existing suite passes |

## API Summary

The scanner exposes no HTTP API.

## Data Model Summary

No change to the JSON report. A new cache folder with one JSON entry per URL.

## Component Interactions

```mermaid
flowchart LR
    C[Checks] -->|GET| W[cached fetch]
    W -->|hit| D[cache folder]
    W -->|miss| N[network]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| CLI tests pass an env with no `HOME`, so the cache stays off | none | U1 |
| New test file | `registry-cache.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/bin/dependency-check.mjs | 9f27c58 | U1 |
| src/scanner/lib/scan.mjs | 9f27c58 | U1 |
| src/scanner/lib/http-cache.mjs | new | U1 |
| src/scanner/test/registry-cache.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/http-cache.mjs, src/scanner/bin/dependency-check.mjs, src/scanner/test/registry-cache.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/usage.md, docs/decisions-index.md, docs/architecture-overview.md, src/scanner/component.yml | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-077 | One hour keeps registry data fresh enough | A scan misses a release made within the hour |

## Open Questions

None.
