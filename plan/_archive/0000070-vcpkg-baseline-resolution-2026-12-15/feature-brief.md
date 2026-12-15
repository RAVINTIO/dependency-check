---
title: "Feature Brief - vcpkg-baseline-resolution"
summary: "Read each vcpkg port version from the baseline file at the builtin-baseline commit."
status: "approved"
version: "0.37.0"
---
# Feature Brief - vcpkg-baseline-resolution

**Feature ID:** 0000070-vcpkg-baseline-resolution

## Business Goal

A `vcpkg.json` port with no override or minimum reads a `baseline-` label today, so the SBOM holds no port version. This row fetches `versions/baseline.json` at the `builtin-baseline` commit and reads each port's version from it.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Baseline versions | As a C++ project owner, I see each vcpkg port's real version | must-have | 1 |
| Safe fallback | As a C++ project owner, I see the baseline label and a cause when the scan can't read the baseline | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Fetches the vcpkg baseline and reads port versions |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | raw.githubusercontent.com | HTTPS | `GET /microsoft/vcpkg/{commit}/versions/baseline.json`, once per commit per scan |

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
- Ports in `vcpkg.json` with no override or minimum, and a 40-hex `builtin-baseline`.

### Out of Scope
- Registries other than the built-in one, from `vcpkg-configuration.json`.
- Transitive port dependencies.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.36.0 form keeps its packages, findings, and decisions | The existing suite passes |
| Bounded reads | One fetch per baseline commit per scan, at most 5,000,000 bytes | Test counts fetches |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- A commit path on `raw.githubusercontent.com` serves the file as the commit holds it. Impact if wrong: a port reads a wrong version.

## Scenario Paths

**Happy path:**

> The owner scans a vcpkg project. Each port reads the version that its baseline pins.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> The fetch fails. Each port keeps its baseline label, and the note names the cause.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A port with no override or minimum reads its baseline version, with `#{port-version}` above 0.
- [ ] AC-2: The scan fetches the baseline once per commit, from the pinned commit path only.
- [ ] AC-3: A failed read keeps the baseline label, and the note names the cause.
