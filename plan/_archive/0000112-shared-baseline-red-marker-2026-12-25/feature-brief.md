---
title: "Feature Brief - shared-baseline-red-marker"
summary: "Let build-log-check accept one shared-baseline RED marker for parallel subagent units."
status: "approved"
version: "0.86.0"
---
# Feature Brief - shared-baseline-red-marker

**Feature ID:** 0000112-shared-baseline-red-marker

## Business Goal

The human asked to close backlog 0000111. Row 0000108 needed a human-approved exception, as one baseline run proved RED for five parallel subagent units.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Shared baseline marker | As the agent, I log one RED marker for parallel subagent units that share a baseline run | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Shared baseline marker | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| pack | scripts | existing | Mark and check build logs |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| none | - | - |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| build-log-check | execution-plan.md | file read | The concurrency plan's Batch column |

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
- The shared marker in the mark script, the check, tests, and the standard.

### Out of Scope
- Changes to GREEN markers.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Integrity | Inline units can't share a RED time | Pack test |
| Compatibility | Every archived build log still passes | Pack test |

## Constraints and Assumptions

### Constraints
- Zero dependencies (ADR-0002).

### Assumptions
- The execution plan sits beside the build log. Impact if wrong: the check flags the shared line.

## Scenario Paths

**Happy path:**

> The agent runs one baseline for five subagent units and logs one shared RED line. The check passes.

**First-run path:**

> Logs with no shared line read as before.

**Error / sad path:**

> A shared line names an inline unit. The check names it in a finding.

**Cross-session continuity:**

> Archived logs keep their meaning.

## Acceptance Criteria

- [ ] AC-1: `build-log-mark.mjs RED U1,U2 --shared` writes one shared line, and the check accepts it for subagent units in one batch.
- [ ] AC-2: The check flags a shared line that names an inline unit or spans two batches. It still flags 3 separate RED lines with one time.
