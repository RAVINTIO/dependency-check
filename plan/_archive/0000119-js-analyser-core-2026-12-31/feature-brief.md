---
title: "Feature Brief - js-analyser-core"
summary: "A bounded JavaScript tokenizer and folder that resolves constants, joins, and decodes without running code."
status: "approved"
version: "0.91.0"
---
# Feature Brief - js-analyser-core

**Feature ID:** 0000119-js-analyser-core

## Business Goal

The behaviour analyser feeds the run-time redirect, install script, and exfiltration rules (ADR-0103).

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Behaviour analyser core | As a rule author, I can ask what string an expression in package code yields, without running the code. | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Behaviour analyser core | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | js-fold | new | Fold expressions to strings |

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
- the tokenizer, the folder, tests, and docs.

### Out of Scope
- rules that use the folder.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Precision | 0 benign blocks in the live sample | Live study |
| Recall | 44 of 44 siblings match | Live check |

## Constraints and Assumptions

### Constraints
- Zero dependencies (ADR-0002).

### Assumptions
- Malware hard-codes its target. Impact if wrong: a redirect through a variable passes with a warning.

## Scenario Paths

**Happy path:**

> A rule asks for the string passed to a call. The folder joins and decodes it.

**First-run path:**

> No setup changes.

**Error / sad path:**

> The argument comes from a function call. The folder returns no value.

**Cross-session continuity:**

> The docs and ADRs record the rule and its score.

## Acceptance Criteria

- [ ] AC-1: `foldAt` folds literals, joins, templates, known names, and the listed decodes, and returns no value for anything else.
- [ ] AC-2: Each cap stops the work, and a 5 MB file folds in under 1 second.
