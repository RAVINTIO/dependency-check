# Execution Plan - pypi-registry-identity

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000092-pypi-registry-identity
**Version:** 0.70.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-152-pypi-identity-findings.md](requirements/req-152-pypi-identity-findings.md) | A removed PyPI package or version blocks |
| [req-153-pypi-age-findings.md](requirements/req-153-pypi-age-findings.md) | A young PyPI release warns |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-186 | Performance | Request cost | At most 1 PyPI project read per name per run | Test that counts requests |
| NFR-187 | Reliability | Stability | Every 0.69.0 form keeps its packages and decisions | The existing suite passes |

## API Summary

The scanner exposes no HTTP API.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `https://pypi.org/pypi/{name}/json` | Project releases and upload times (consumed) | PyPI registry identity |

## Data Model Summary

No schema change. The report format stays as it is.

## Component Interactions

```mermaid
flowchart LR
    P[Python lockfile records] --> I[registry-identity check]
    I --> C[PyPI project client]
    C -->|GET| X[pypi.org]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Identity check serves PyPI | `ecosystems.test.mjs` reads `IDENTITY_ECOSYSTEMS` by name only. `scan.test.mjs` Python fixtures gain PyPI project reads | U2 |
| New test file | `pypi-registry-identity.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/checks/registry-identity.mjs | 5ed2fe5 | U1 |
| src/scanner/test/pypi-registry-identity.test.mjs | new | U1 |
| src/scanner/lib/pypi-info.mjs | e5a16d6 | U2 |
| src/scanner/lib/ecosystems.mjs | 9e1c844 | U2 |
| src/scanner/lib/scan.mjs | 3f5763f | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/checks/registry-identity.mjs, src/scanner/test/pypi-registry-identity.test.mjs | 1 | U2 wires the rules that U1 adds | none |
| U2 | U1 | src/scanner/lib/pypi-info.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/lib/scan.mjs, src/scanner/test/pypi-registry-identity.test.mjs, src/scanner/test/scan.test.mjs | 2 | Needs the U1 rules | none |
| U3 living docs | U2 | docs/python-lockfiles.md, docs/checks.md, docs/decisions-index.md | 3 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-081 | PyPI answers 404 for a removed project | A removed package gets an `info` finding |

## Open Questions

None.
