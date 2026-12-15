# Execution Plan - pypi-registry-checks

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000055-pypi-registry-checks
**Version:** 0.40.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-119-pypi-checks.md](requirements/req-119-pypi-checks.md) | The licence and maintenance checks serve PyPI packages |
| [req-120-more-lockfiles.md](requirements/req-120-more-lockfiles.md) | The scanner reads `pdm.lock` and `pylock.toml` |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-125 | Performance | Reads | At most one PyPI read per package version per scan | Test counts fetch calls |
| NFR-126 | Reliability | Stability | Every 0.39.0 form keeps its packages, findings, and decisions | The existing suite passes |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://pypi.org/pypi/{name}/{version}/json | PyPI version metadata (consumed) | PyPI checks |

## Data Model Summary

No schema change. PyPI packages gain findings of existing kinds. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| PYPI[PyPI JSON API]
    CLI -->|HTTPS GET| DD[deps.dev Scorecard]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Checks gain PyPI | `src/scanner/test/ecosystems.test.mjs:65` asserts the list each check uses | U1 |
| New lockfile names | `src/scanner/test/ecosystems.test.mjs:24` lists every name | U2 |
| New lockfile names | `src/scanner/test/scan.test.mjs:1769` lists the truncated-tree skips | U2 |
| New lockfile names | `src/scanner/test/scan.test.mjs:1795` and `:1827` count unread lockfiles. The first scan missed them | U2 |
| New test file | `pypi-registry.test.mjs`. The root `npm test` glob picks it up | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/pypi-info.mjs | new | U1 |
| src/scanner/lib/checks/licence.mjs | 3a17501 | U1 |
| src/scanner/lib/checks/maintenance-health.mjs | 3a17501 | U1 |
| src/scanner/lib/scan.mjs | e661fc4 | U1 |
| src/scanner/lib/ecosystems.mjs | 9463519 | U1, U2 |
| src/scanner/lib/python-lock.mjs | 99339cc | U2 |
| src/scanner/test/ecosystems.test.mjs | 3a17501 | U1, U2 |
| src/scanner/test/scan.test.mjs | e661fc4 | U2 |
| src/scanner/test/pypi-registry.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/pypi-info.mjs, src/scanner/lib/checks/licence.mjs, src/scanner/lib/checks/maintenance-health.mjs, src/scanner/lib/scan.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/pypi-registry.test.mjs | 1 | U2 shares `ecosystems.mjs` | none |
| U2 | U1 | src/scanner/lib/python-lock.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/pypi-registry.test.mjs | 2 | Shares files with U1 | none |
| U3 living docs | U2 | docs/python-lockfiles.md, docs/checks.md, docs/architecture-overview.md, docs/decisions-index.md | 3 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-051 | A licence classifier names one licence | A tier may differ |

## Open Questions

None.
