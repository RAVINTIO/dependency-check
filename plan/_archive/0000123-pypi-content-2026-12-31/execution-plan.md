# Execution Plan - pypi-content

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000123-pypi-content
**Version:** 0.95.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-186-pypi-content.md](requirements/req-186-pypi-content.md) | PyPI content signals |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-237 | Safety | No code runs, and only verified bytes are read | `sha256` match before any read | Unit test |
| NFR-238 | Cost | A PyPI package 30 days old or older | No file read | Unit test |

## API Summary

No API changes. The identity check takes an optional `pypiArchives` client.

## Data Model Summary

None.

## Component Interactions

```mermaid
flowchart LR
    P[PyPI project JSON] --> Y{package under 30 days?}
    Y -- no --> N[no file read]
    Y -- yes --> F[sdist and first wheel]
    F --> V{sha256 matches?}
    V -- no --> I[info finding]
    V -- yes --> R{setup.py or .pth hit?}
    R -- yes --> B[block 100]
    R -- no --> N2[no finding]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| PyPI identity findings | `src/scanner/test/pypi-registry-identity.test.mjs` | U1 |
| Benchmark rules | `src/scanner/test/benchmark.test.mjs` | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/content-signals.mjs | new | U1 |
| src/scanner/lib/pypi-archive.mjs | new | U1 |
| src/scanner/lib/checks/registry-identity.mjs | c3b7267 | U1 |
| src/scanner/lib/scan/checks.mjs | 8636f23 | U1 |
| src/scanner/tools/benchmark.mjs | c3b7267 | U1 |
| docs/checks.md | c3b7267 | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/content-signals.mjs, src/scanner/lib/pypi-archive.mjs, src/scanner/lib/checks/registry-identity.mjs, src/scanner/lib/scan/checks.mjs, src/scanner/tools/benchmark.mjs, src/scanner/test/, corpus.json | 1 | U2 documents it | none |
| U2 living docs | U1 | docs/checks.md, docs/capability-checks.md, docs/malware-benchmark.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-106 | A hostile release ships the payload in its sdist or wheel | A payload fetched later passes |

## Open Questions

None.
