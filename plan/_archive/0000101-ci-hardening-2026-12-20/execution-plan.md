# Execution Plan - ci-hardening

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000101-ci-hardening
**Version:** 0.78.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-163-ci-hardening.md](requirements/req-163-ci-hardening.md) | CI hardening |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-203 | Security | Injection | No `${{ }}` inside any `run:` script | Workflow test |
| NFR-204 | Reliability | Stability | Every CI check passes | CI run |

## API Summary

The scanner exposes no HTTP API. No consumed endpoint changes.

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    W[workflow step] -->|env| S[run script]
    D[dependabot.yml] --> P[weekly action PRs]
    T[workflow-safety test] --> W
    T --> D
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New guard test | `workflow-safety.test.mjs` | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| .github/workflows/ravintio.yml | 18cf952 | U1 |
| .github/dependabot.yml | new | U1 |
| src/scanner/test/workflow-safety.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | .github/workflows/ravintio.yml, .github/dependabot.yml, src/scanner/test/workflow-safety.test.mjs | 1 | One small unit, so no split pays off | none |
| U2 living docs | U1 | docs/decisions-index.md, docs/adr/0095-ci-hardening.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-089 | Dependabot runs on this repository | No proposals arrive |

## Open Questions

None.
