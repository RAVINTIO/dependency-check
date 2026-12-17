# Execution Plan - weekly-download-sources

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000082-weekly-download-sources
**Version:** 0.62.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-144-pypi-weekly-downloads.md](requirements/req-144-pypi-weekly-downloads.md) | Young PyPI packages take pypistats.org downloads |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-169 | Performance | Young only | pypistats reads only for packages first published in the last 365 days | Test that counts requests |
| NFR-170 | Reliability | Stability | Every 0.61.0 form keeps its packages, findings, and decisions | The existing suite passes |

## API Summary

The scanner exposes no HTTP API.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `https://pypistats.org/api/packages/{name}/recent` | PyPI recent downloads (consumed) | Weekly download sources |

## Data Model Summary

No schema change. PyPI records gain spike and unused findings.

## Component Interactions

```mermaid
flowchart LR
    R[reputation check] --> P[PyPI stats client]
    P -->|GET| D[deps.dev]
    P -->|GET| S[pypistats.org]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| PyPI stats gain downloads | `depsdev-reputation.test.mjs` expects no-dependents warns for young PyPI packages, and its fake fetch answers 404 for pypistats | U1 |
| New test file | `pypi-downloads.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/registry-data.mjs | 9e1c844 | U1 |
| src/scanner/test/pypi-downloads.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/registry-data.mjs, src/scanner/test/pypi-downloads.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/python-lockfiles.md, docs/reputation-checks.md, docs/dotnet-packages.md, docs/ruby-gems.md, docs/dart-packages.md, docs/decisions-index.md, docs/usage.md, docs/architecture-overview.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-073 | pypistats.org keeps its `recent` endpoint | A PyPI package falls back to the no-dependents rule |

## Open Questions

None.
