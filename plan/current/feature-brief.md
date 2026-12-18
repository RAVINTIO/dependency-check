---
title: "Feature Brief - sarif-output"
summary: "Write one SARIF 2.1.0 file per scanned repo for GitHub code scanning."
status: "approved"
version: "0.64.0"
---
# Feature Brief - sarif-output

**Feature ID:** 0000084-sarif-output

## Business Goal

A scan writes JSON, Markdown, and SBOM files, but no CI tool can read its findings as alerts. This row writes one SARIF 2.1.0 file per scanned repo. GitHub code scanning and other SARIF readers then show each warn and block finding as an alert on the lockfile.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| SARIF output | As a repo owner, I upload the scan's SARIF file to GitHub code scanning and see each warn and block finding as an alert | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | SARIF output | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Writes the SARIF files |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM and SARIF files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | local disk | file write | SARIF 2.1.0 JSON |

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
- One SARIF 2.1.0 file per scanned repo, named `{stem}-sarif-{slug}.sarif`.
- One rule per check id, and one result per warn or block finding.
- A `--no-sarif` flag that skips the files.

### Out of Scope
- Uploading the file to GitHub, which the owner's CI does.
- `security-severity` scores, as findings carry points, not CVSS scores.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.63.0 report keeps its packages and decisions | The existing suite passes |
| Stable alerts | A rerun gives the same fingerprint for the same finding | Test that compares two builds |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- GitHub code scanning accepts a result whose location is a lockfile at line 1. Impact if wrong: the upload rejects the file.

## Scenario Paths

**Happy path:**

> The owner scans a repo with one blocked package. The SARIF file holds one `error` result on that package's lockfile.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> The SARIF write fails. The run removes the SARIF files it made and exits with the usage code, as an SBOM failure does.

**Cross-session continuity:**

> Each run writes its own files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each scanned repo gets one SARIF 2.1.0 file with one result per warn or block finding, at level `warning` or `error`.
- [ ] AC-2: Each result names its check id as a rule, the lockfile as its location, and a fingerprint that stays the same across runs.
- [ ] AC-3: `--no-sarif` writes no SARIF file, and a failed SARIF write exits with the usage code.
