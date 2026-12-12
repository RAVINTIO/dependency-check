---
title: "Feature Brief - name-traps"
summary: "Flag a package name one edit from a popular package, and a private name that also exists on the public npm registry."
status: "approved"
version: "0.5.0"
---
# Feature Brief - name-traps

**Feature ID:** 0000005-name-traps

## Business Goal

An attacker publishes a package whose name differs from a popular one by one character. A developer who mistypes the name installs it. An attacker also publishes a private internal name on the public registry, so a wrong registry setting pulls the attacker's copy. This row flags both name traps.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Popular names | As a repo owner, I get a list of popular npm names once per scan, so that each name gets compared with them | must-have | 1 |
| Typosquatting | As a repo owner, I see a warn for a name one edit from a popular package, so that I catch a mistyped install | must-have | 1 |
| Dependency confusion | As a repo owner, I see a warn for a private name with a public twin, so that I fix my registry setting | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All three | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Adds the popular names client and the `name-traps` check |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | npm-high-impact on GitHub | HTTPS | `GET /wooorm/npm-high-impact/main/lib/top.js` |
| scanner | npm registry | HTTPS | `GET /{name}`, shared with the registry identity check |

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
- A popular names client that downloads the list once per run and reads names from it without running it.
- A typosquat rule: one edit, or the same name without separators, from one of the top 5,000 names.
- A dependency confusion rule for entries on another registry host.
- A `--no-public-lookup` flag that keeps private names off the public registry.

### Out of Scope
- Scoped name tricks, such as `@foo/lodash`.
- Homoglyphs beyond ASCII. npm names hold lower-case ASCII only.
- Authenticated lookups on private registries.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Call count | One list download per run | Test counts fake fetch calls |
| Speed | 1,000 names compared with 5,000 popular names in under 2 seconds | `node:test` timing test |
| Privacy | 0 public lookups of private names with `--no-public-lookup` | Test inspects every request |
| Safety | The list file never runs as code | Code review and a test with a hostile list |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).
- The GitHub token never goes to GitHub raw content or the registry.

### Assumptions
- The npm-high-impact list stays at its path and keeps one quoted name per line. Impact if wrong: the typosquat rule gives an info finding and no warn.

## Scenario Paths

**Happy path:**

> The owner runs a scan. The scanner downloads the popular names once and compares each name. A near-miss name warns, and a private name with a public twin warns.

**First-run path:**

> The caches start empty in every run. No state persists between runs.

**Error / sad path:**

> The list download fails. Each package version gets one info finding, and the scan goes on.

**Cross-session continuity:**

> The list lives in memory only. A rerun repeats the download.

## Acceptance Criteria

- [ ] AC-1: The client downloads the list once per run and keeps only valid npm names.
- [ ] AC-2: A name one edit from a top-5,000 name, and not itself on the list, gives a `warn` finding worth 40 points.
- [ ] AC-3: A name equal to a top-5,000 name without its `-`, `_`, and `.` separators gives the same `warn` finding.
- [ ] AC-4: An entry on another host whose name the public registry holds with other content gives a `warn` finding worth 40 points.
- [ ] AC-5: An entry on another host whose public twin has the same version and hash gives no confusion finding.
- [ ] AC-6: With `--no-public-lookup`, no other-host name reaches the public registry.
- [ ] AC-7: A list download failure adds one 0-point info finding per package version, and the scan goes on.
