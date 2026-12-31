---
title: "Feature Brief - exfiltration"
summary: "The scanner flags code that sends environment data, command output, or credential files to the network."
status: "approved"
version: "0.94.0"
---
# Feature Brief - exfiltration

**Feature ID:** 0000122-exfiltration

## Business Goal

Behaviour-based malware detection, item 5: exfiltration (ADR-0103, ADR-0105).

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Exfiltration rule | As a maintainer, I see a block when an install script sends my secrets to the network, so that they stay private. | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Exfiltration rule | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | capabilities, tarball, registry identity | changed | Find secret sources beside a network sink, list install files that do it, and block |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| none | - | - |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| check | npm registry | HTTPS | Packuments and tarballs |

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
- `sendsSecrets` in `capabilities.mjs`, install files in the tarball summary, the block, the benchmark rule and floor, tests, and docs.

### Out of Scope
- Data flow tracking (ADR-0105). Python and Ruby content (rows 0000123 and 0000124).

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
- Malware names its secret source with literals in the same file. Impact if wrong: a source built from the network passes.

## Scenario Paths

**Happy path:**

> A `postinstall` file posts `JSON.stringify(process.env)` with `fetch`. The scan blocks the version.

**First-run path:**

> No setup changes. The check reads the tarball on the first scan.

**Error / sad path:**

> A file passes `env: process.env` to a child and calls `fetch`. The rule reports nothing.

**Cross-session continuity:**

> The docs and ADR-0105 record the rule and its score.

## Acceptance Criteria

- [ ] AC-1: `sendsSecrets` is true for a file with a network sink and a secret source. A source is the whole `process.env` in serial form, a recon command run through `child_process`, or a credential file path.
- [ ] AC-2: A single variable read, `env: process.env`, or a source with no network sink gives false.
- [ ] AC-3: The identity check blocks a version whose install script runs a file that sends secrets.
- [ ] AC-4: The benchmark scores `exfiltration` at precision 1 and recall 1, and the floor holds both.
