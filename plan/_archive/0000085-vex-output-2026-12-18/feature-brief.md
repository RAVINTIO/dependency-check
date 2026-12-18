---
title: "Feature Brief - vex-output"
summary: "Write one CycloneDX 1.5 VEX file per scanned repo."
status: "approved"
version: "0.65.0"
---
# Feature Brief - vex-output

**Feature ID:** 0000085-vex-output

## Business Goal

The SBOM lists packages but no vulnerability state. VEX readers such as Dependency-Track need a state for each advisory. This row writes one CycloneDX 1.5 VEX file per scanned repo.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| CycloneDX VEX output | As a security reviewer, I load the scan's VEX file into my VEX reader and see each advisory with a state | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | CycloneDX VEX output | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Writes the VEX files |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM, SARIF, and VEX files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | local disk | file write | CycloneDX 1.5 JSON with `vulnerabilities` |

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
- One CycloneDX 1.5 VEX file per scanned repo, named `{stem}-vex-{slug}.cdx.json`.
- One vulnerability per advisory id, with a state, a rating, a fix advice, and the packages it affects.
- A `--no-vex` flag that skips the files.

### Out of Scope
- `not_affected` states, as the scanner reads no call paths.
- VEX in the CSAF or OpenVEX formats.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.64.0 report keeps its packages and decisions | The existing suite passes |
| One entry per advisory | An advisory on two packages gives one vulnerability with two `affects` refs | Test |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- A KEV listing or malware label justifies the `exploitable` state. Impact if wrong: a reader ranks the advisory too high.

## Scenario Paths

**Happy path:**

> The owner scans a repo with one vulnerable package. The VEX file holds one vulnerability in state `in_triage` with an upgrade advice.

**First-run path:**

> No state persists between runs.

**Error / sad path:**

> The VEX write fails. The run removes the VEX files it made and exits with the usage code.

**Cross-session continuity:**

> Each run writes its own files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each scanned repo gets one CycloneDX 1.5 VEX file with one vulnerability per advisory id and an `affects` ref per package.
- [ ] AC-2: A KEV or malicious advisory gets state `exploitable`. Any other gets `in_triage`. A fixed version gives response `update` and its advice.
- [ ] AC-3: `--no-vex` writes no VEX file, and a failed VEX write exits with the usage code.
