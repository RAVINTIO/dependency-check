---
title: "Feature Brief - python"
summary: "Scan Python lockfiles through a PyPI adapter, with OSV, SBOM, and hash checks."
status: "approved"
version: "0.18.0"
---
# Feature Brief - python

**Feature ID:** 0000036-python

## Business Goal

Today the scan finds no Python lockfile, so a Python repo gets no report. This row adds a PyPI adapter. Each Python package then gets the vulnerability, hash, and SBOM checks.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| uv and Poetry lockfiles | As a repo owner, I see `uv.lock` and `poetry.lock` packages scanned, with direct and dev flags | must-have | 1 |
| Pipenv and pip files | As a repo owner, I see `Pipfile.lock` and pinned `requirements.txt` packages scanned | must-have | 1 |
| PyPI checks | As a repo owner, I see PyPI advisories, hash findings, and `pkg:pypi` SBOM entries for Python packages | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All three features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads Python lockfiles through a TOML subset reader and a PyPI adapter |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type |
| scanner | OSV API | HTTPS | `POST /v1/querybatch` with ecosystem `PyPI` |

## Stack

| Concern | Decision |
|---------|----------|
| Language | JavaScript (ESM) with JSDoc types |
| Runtime | Node.js 22 |
| Framework | none |
| Frontend | none |
| Database | none |
| ORM | none |
| Testing | `node:test` |
| IaC | none |
| Cloud | none |
| Compute | local CLI |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- `uv.lock`, `poetry.lock`, `Pipfile.lock`, and `requirements.txt`.
- `pyproject.toml` and `Pipfile` as companion manifests for direct flags.
- OSV lookups, hash findings, and SBOM entries for PyPI packages.

### Out of Scope
- `pdm.lock`, `pylock.toml`, and `setup.py`. No sample repo in discovery uses them.
- Unpinned requirement lines. They name no version, so they give no record.

### Deferred
- Licence, maintenance, reputation, and registry checks for PyPI. They need a PyPI JSON client. Backlog entry.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.17.0 npm lockfile form keeps its packages and flags | The existing suite passes |
| Fail closed | A TOML form outside the subset raises a lockfile error and exit 4 | Test reads one |
| Isolation | An npm and a PyPI package with one name and version get separate OSV results | Test scans both |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- Lockfiles hold no multi-line strings. Impact if wrong: the reader refuses the file with exit 4.

## Scenario Paths

**Happy path:**

> The owner scans a uv repo. Each package gets OSV, hash, and SBOM results, with flags from the workspace members.

**First-run path:**

> No state persists between runs. Each run reads the files afresh.

**Error / sad path:**

> A lockfile uses a TOML form the reader refuses. The entry reads unread with the line number, and the run exits 4.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: `uv.lock` and `poetry.lock` yield one package per name and version, with direct and dev flags.
- [ ] AC-2: `Pipfile.lock` and pinned `requirements.txt` lines yield packages, and unpinned lines give none.
- [ ] AC-3: PyPI packages get OSV advisories under ecosystem `PyPI`, `pkg:pypi` URLs, and SBOM hashes.
