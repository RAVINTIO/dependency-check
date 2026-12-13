# Execution Plan - python

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000036-python
**Version:** 0.18.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-073-uv-poetry.md](requirements/req-073-uv-poetry.md) | `uv.lock` and `poetry.lock` parse with flags |
| [req-074-pipenv-pip.md](requirements/req-074-pipenv-pip.md) | `Pipfile.lock` and pinned requirements parse |
| [req-075-pypi-checks.md](requirements/req-075-pypi-checks.md) | OSV, hash, and SBOM results for PyPI |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-080 | Reliability | Stability | Every 0.17.0 npm lockfile form keeps its packages and flags | The existing suite passes |
| NFR-081 | Security | Fail closed | A TOML form outside the subset raises a lockfile error with its line | Test reads one |
| NFR-082 | Reliability | Isolation | An npm and a PyPI package with one name and version get separate OSV results | Test scans both |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/repos/{owner}/{repo}/contents/{path} | One lockfile or manifest, raw media type (consumed) | Lockfile read |
| POST | https://api.osv.dev/v1/querybatch | Advisory ids per package, now with ecosystem `PyPI` (consumed) | PyPI checks |

## Data Model Summary

The `ecosystem` field of packages and lockfile entries gains the value `pypi`. The data contract moves to 1.7.0. The change is additive.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API: trees, lockfiles, manifests]
    CLI -->|HTTPS POST and GET| OSV[OSV API]
    CLI -->|HTTPS GET| NPM[npm registry and other feeds]
    CLI -->|read| SRC[local folder]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New lockfile names | `src/scanner/test/ecosystems.test.mjs:24` lists every name | U2 |
| New lockfile names | `lockfile-search.test.mjs` and `scan.test.mjs` count search skips per adapter name | U2 |
| OSV ecosystem from record | `osv.test.mjs:109`, `osv.test.mjs:183`, `osv.test.mjs:260` expect `npm` queries | U4 |
| Check serves PyPI | `ecosystems.test.mjs:57` uses a `go` package with an npm-only check | none found |
| New test files | `toml-subset.test.mjs` and `python-lock.test.mjs`. The root `npm test` glob picks them up | U1, U2, U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/toml-subset.mjs | new | U1 |
| src/scanner/lib/python-lock.mjs | new | U2 |
| src/scanner/lib/ecosystems.mjs | af8e875 | U2 |
| src/scanner/lib/scan.mjs | 41e0034 | U2 |
| src/scanner/lib/osv.mjs | b9c7158 | U4 |
| src/scanner/lib/sbom.mjs | 519eefd | U4 |
| src/scanner/lib/checks/known-vulnerability.mjs | 07484fc | U4 |
| src/scanner/test/ecosystems.test.mjs | af8e875 | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 TOML reader | none | src/scanner/lib/toml-subset.mjs, src/scanner/test/toml-subset.test.mjs | 1 | U2 and U3 read its output | none |
| U2 uv and Poetry | U1 | src/scanner/lib/python-lock.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/lib/scan.mjs, src/scanner/test/python-lock.test.mjs | 2 | Adds the adapter that U3 extends | none |
| U3 Pipenv and pip | U2 | src/scanner/lib/python-lock.mjs, src/scanner/test/python-lock.test.mjs | 3 | Shares files with U2 | none |
| U4 PyPI checks | U2 | src/scanner/lib/osv.mjs, src/scanner/lib/sbom.mjs, src/scanner/lib/checks/known-vulnerability.mjs, their tests | 3 | none | none |
| U5 living docs | U3, U4 | docs/lockfile-forms.md, docs/checks.md, docs/architecture-overview.md, docs/decisions-index.md, README.md | 4 | Documents U1 to U4 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-029 | Python lockfiles hold no multi-line strings | The reader refuses the file with exit 4 |

## Open Questions

None.
