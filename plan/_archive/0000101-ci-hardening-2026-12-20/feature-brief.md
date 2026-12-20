---
title: "Feature Brief - ci-hardening"
summary: "Pass workflow inputs through env, and let Dependabot propose action updates."
status: "approved"
version: "0.78.0"
---
# Feature Brief - ci-hardening

**Feature ID:** 0000101-ci-hardening

## Business Goal

Goal item 3 asks for security throughout. The CI audit found that one workflow step puts `${{ github.base_ref }}` straight into a shell script. It also found no Dependabot file, so the SHA-pinned actions never get update proposals.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| CI hardening | As a maintainer, I trust that no workflow input reaches a shell as code, and that pinned actions stay current | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | CI hardening | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| CI workflows | GitHub Actions | existing | Pass inputs through `env` |
| Dependabot config | GitHub config | new | Proposes action updates each week |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| Dependabot | GitHub Actions pins | Pull request | Weekly update proposals |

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
- Moving every `${{ }}` expression out of `run:` scripts into `env`.
- `.github/dependabot.yml` for the `github-actions` ecosystem.
- A test that fails if a `run:` script holds a `${{ }}` expression.

### Out of Scope
- Pinning Node in `pack-tests`. ADR-0024 runs it on the runner's own Node on purpose.
- A CODEOWNERS file. It needs owner handles, which only the human can name.
- A `files` allowlist in `package.json`. The package is private and never published.
- npm updates in Dependabot. The scanner has no npm dependency (ADR-0002).

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Injection | No `${{ }}` inside any `run:` script | Workflow test |
| Stability | Every CI check passes on the PR | CI run |

## Constraints and Assumptions

### Constraints
- Zero dependencies (ADR-0002). Actions stay pinned to a full SHA.

### Assumptions
- Dependabot runs on this repository. Impact if wrong: no proposals arrive, and nothing else changes.

## Scenario Paths

**Happy path:**

> A PR runs CI. Each step reads its inputs from `env`.

**First-run path:**

> Dependabot reads the new file and opens its first proposals within a week.

**Error / sad path:**

> A later edit puts `${{ }}` back into a `run:` script. The workflow test fails.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: No `run:` script in `.github/workflows/` holds a `${{ }}` expression. Each such input passes through `env`.
- [ ] AC-2: `.github/dependabot.yml` asks for weekly `github-actions` updates.
- [ ] AC-3: A test fails when a `run:` script holds a `${{ }}` expression, or when the Dependabot file is missing.
