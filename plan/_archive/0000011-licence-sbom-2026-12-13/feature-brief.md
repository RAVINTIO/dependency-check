---
title: "Feature Brief - licence-sbom"
summary: "Check each package licence against an approved list and against the previous release, and write a CycloneDX SBOM per repo."
status: "approved"
version: "0.12.0"
---
# Feature Brief - licence-sbom

**Feature ID:** 0000011-licence-sbom

## Business Goal

A team must know that it may legally use each dependency, and it must keep an inventory of them. The north star asks the scanner to check each licence against an approved list, to flag a licence change, and to write an SBOM.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Licence data | As a repo owner, I see each package's licence and hash in the report | must-have | 1 |
| Licence rules | As a repo owner, I see points when a licence falls outside my approved list or leaves it in a release | must-have | 1 |
| SBOM | As a repo owner, I get a CycloneDX SBOM per scanned repo | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All three | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Adds the licence parser, the `licence` check, and the SBOM writer |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | npm registry | HTTPS | `GET /{name}`, read by the existing client |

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
- The lockfile `license` field, and the registry licence as a fallback and for the previous release.
- An SPDX expression parser with AND, OR, WITH, and brackets.
- A default approved list, a review list for weak copyleft, and a repeatable `--allow-licence` flag.
- `license` and `integrity` on each report package entry.
- A CycloneDX 1.5 JSON SBOM per scanned repo, and a `--no-sbom` flag.

### Out of Scope
- Licence text inside tarballs.
- State between scans. The previous release stands in for the last approved version.
- SPDX SBOM output.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Calls | No request beyond the packument that the scan already reads | Test counts fake fetch calls |
| File safety | Each SBOM gets mode 0600 and never replaces a file | Test inspects the files |
| Reason safety | Reasons carry constants only, never licence text | Test with a hostile licence |
| Noise | Weak copyleft alone stays under the warn threshold | Test sums each rule against the threshold |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).
- Report files follow ADR-0013.

### Assumptions
- npm keeps writing `license` into lockfile entries. Impact if wrong: the check falls back to the registry licence.

## Scenario Paths

**Happy path:**

> The owner runs a scan. A GPL package warns, and the output folder holds one SBOM per repo.

**First-run path:**

> No state persists between runs. The previous release stands in for the last approved version.

**Error / sad path:**

> A licence expression does not parse. The version gets points, and the SBOM keeps the raw text as a licence name.

**Cross-session continuity:**

> Each run writes its own SBOM files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A licence outside the approved and review lists gives a `warn` worth 20 points.
- [ ] AC-2: A weak copyleft licence gives a `warn` worth 10. An OR expression passes when any branch passes.
- [ ] AC-3: A missing licence or a custom licence gives 10 points. `UNLICENSED` gives 20.
- [ ] AC-4: A licence that leaves the approved list since the previous release adds 10 points.
- [ ] AC-5: `--allow-licence` adds an id to the approved list for the run.
- [ ] AC-6: Each report package entry holds `license` and `integrity`. Each scanned repo gets a CycloneDX 1.5 SBOM with mode 0600.
- [ ] AC-7: `--no-sbom` writes no SBOM, and reasons never quote licence text.
