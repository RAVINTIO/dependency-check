---
title: "Feature Brief - obfuscated-install"
summary: "The scanner decodes the code that an install script runs and blocks a hidden shell or network payload."
status: "approved"
version: "0.93.0"
---
# Feature Brief - obfuscated-install

**Feature ID:** 0000121-obfuscated-install

## Business Goal

Behaviour-based malware detection, item 4: obfuscated install scripts (ADR-0103, ADR-0104).

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Obfuscated install block | As a maintainer, I see a block when an install script decodes and runs a hidden shell or network payload, so that the payload never runs on my machines. | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Obfuscated install block | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | capabilities, tarball, registry identity | changed | Decode run payloads, list install files that hide one, and block |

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
- `hidesPayload` in `capabilities.mjs`, install files in the tarball summary, the block in the identity check, the benchmark rule and floor, tests, and docs.

### Out of Scope
- Exfiltration (row 0000122) and Python or Ruby content (rows 0000123 and 0000124).

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Precision | 1 on the corpus | Benchmark floor |
| Recall | 0.66 on the corpus, 1 on npm samples | Benchmark floor |

## Constraints and Assumptions

### Constraints
- Zero dependencies (ADR-0002). No package code runs.

### Assumptions
- The payload decodes from literals in the same file. Impact if wrong: a payload fetched at run time passes this rule.

## Scenario Paths

**Happy path:**

> A package's `postinstall` runs a file that evals a base64 string holding `child_process`. The scan blocks the version.

**First-run path:**

> No setup changes. The check reads the tarball on the first scan.

**Error / sad path:**

> The tarball read fails. The check gives an info finding and no block.

**Cross-session continuity:**

> The docs and ADR-0104 record the rule and its score.

## Acceptance Criteria

- [ ] AC-1: `hidesPayload` is true when a run call's code decodes to text that loads `child_process` or a network module. A run call is `eval`, `Function`, or a `vm` run. Nested hidden code counts too. A decoded data string or a plain `eval` gives false.
- [ ] AC-2: The tarball summary lists each install file that hides a payload. That is a file that a `node` install script runs, or `package.json` for inline `node -e` code.
- [ ] AC-3: The identity check blocks a version with an install script whose summary lists a hidden payload. A failed read gives an info finding.
- [ ] AC-4: The benchmark scores `obfuscated-install` at precision 1 and recall 0.66 or more, and the floor holds both.
