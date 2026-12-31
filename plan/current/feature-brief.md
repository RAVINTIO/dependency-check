---
title: "Feature Brief - pypi-content"
summary: "The scanner flags code that sends environment data, command output, or credential files to the network."
status: "approved"
version: "0.95.0"
---
# Feature Brief - pypi-content

**Feature ID:** 0000123-pypi-content

## Business Goal

Behaviour-based malware detection, item 6: PyPI content (ADR-0103, ADR-0106).

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| PyPI content signals | As a maintainer, I see a block when a young PyPI package downloads and runs code at install or hides code in a `.pth` file, so that it never runs. | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | PyPI content signals | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | content signals, PyPI archive, registry identity | changed | Read sdists and wheels of young packages, find install downloads and hidden `.pth` code, and block |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| none | - | - |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| check | PyPI | HTTPS | Project JSON and release files on `files.pythonhosted.org` |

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
- `downloadsAndRuns` and `pthRunsHiddenCode`, the PyPI archive reader, the young package block, the benchmark rules and floors, tests, and docs.

### Out of Scope
- RubyGems content (row 0000124). Older PyPI packages (ADR-0106).

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Precision | 1 on the corpus | Benchmark floor |
| Recall | 1 on the corpus | Benchmark floor |

## Constraints and Assumptions

### Constraints
- Zero dependencies (ADR-0002). No package code runs.

### Assumptions
- A hostile release ships an sdist or a wheel that holds the payload. Impact if wrong: a payload fetched later passes.

## Scenario Paths

**Happy path:**

> A 3-day-old package ships a `setup.py` that pipes `curl` to `sh`. The scan blocks the version.

**First-run path:**

> No setup changes. The check reads the release files on the first scan.

**Error / sad path:**

> The file download fails or its hash differs. The check gives an info finding and no block.

**Cross-session continuity:**

> The docs and ADR-0106 record the rules and their scores.

## Acceptance Criteria

- [ ] AC-1: `downloadsAndRuns` is true for a shell download piped to a shell or `exec` of a fetched body. `pthRunsHiddenCode` is true for a `.pth` import line that runs decoded or shell code.
- [ ] AC-2: The archive reader verifies the `sha256`, reads `.tar.gz` and `.whl` files, and lists the top-level `setup.py` and `.pth` files that hit.
- [ ] AC-3: The identity check blocks a PyPI version under 30 days old whose files hit. An older package reads no file, and a failed read gives an info finding.
- [ ] AC-4: The benchmark scores `install-download` and `obfuscated-install` at precision 1 and recall 1, and the floors hold both.
