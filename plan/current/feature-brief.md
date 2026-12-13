---
title: "Feature Brief - release-behaviour"
summary: "Compare each package version with the release before it for install scripts, publisher changes, new patch dependencies, and size jumps."
status: "approved"
version: "0.9.0"
---
# Feature Brief - release-behaviour

**Feature ID:** 0000008-release-behaviour

## Business Goal

Attackers who take over a package push a release that behaves unlike the one before it. The north star asks the scanner to compare each version with the previous one. This row flags install scripts, first-time publishers, new patch dependencies, and size jumps.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Registry release fields | As a repo owner, I get each version's install scripts, publisher, size, and dependencies from the packument the scan already reads | must-have | 1 |
| Release rules | As a repo owner, I see a warn when a release adds an install script, and small weights for weaker changes | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Adds the release fields to the registry cache and the `release-behaviour` check |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |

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
- The registry slim cache keeps each version's install script digest, publisher, unpacked size, and dependency names.
- The previous release is the highest lower version. A stable version skips prereleases.
- Rules for an added or changed install script, a first-time publisher, a new dependency in a patch release, and a size jump.

### Out of Scope
- File contents and code capabilities, which belong to the capability diff row.
- Maintainer list changes, as the packument keeps only the current list.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Call count | No call beyond the packument that the registry client already reads | Test counts fake fetch calls |
| Memory | The cache keeps a digest of install scripts, never their text | Test inspects the slim cache |
| Reason safety | Reasons carry constants, numbers, and checked package names only | Test with hostile names and scripts |
| Noise | No weak sign warns alone | Test sums each weak sign against the threshold |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).
- Install scripts and publisher names are publisher text, so reasons never quote scripts.

### Assumptions
- The registry keeps the `_npmUser` field for each version. Impact if wrong: the publisher rule gives no finding.

## Scenario Paths

**Happy path:**

> The owner runs a scan. A version whose previous release had no install script, but which has one, warns.

**First-run path:**

> The caches start empty in every run. No state persists between runs.

**Error / sad path:**

> The registry fails. The registry identity check reports it, and this check gives no finding.

**Cross-session continuity:**

> Packuments live in memory only. A rerun repeats the calls.

## Acceptance Criteria

- [ ] AC-1: A version with an install script, whose previous release had none, gives a `warn` worth 40 points.
- [ ] AC-2: A changed install script adds 10 points.
- [ ] AC-3: A publisher who released no earlier version adds 10 points, unless GitHub Actions published it with provenance.
- [ ] AC-4: A patch release that adds a dependency adds 10 points, and the reason names up to 3 checked names.
- [ ] AC-5: Unpacked size over 5 times the previous and over 1 MB larger adds 10 points.
- [ ] AC-6: A first release, a version whose release data is missing, or a weak sign on a version over 365 days old adds no finding.
- [ ] AC-7: The check sends no call beyond the packument, and reasons never quote an install script.
