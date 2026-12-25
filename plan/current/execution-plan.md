# Execution Plan - shared-baseline-red-marker

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000112-shared-baseline-red-marker
**Version:** 0.86.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-177-shared-baseline-marker.md](requirements/req-177-shared-baseline-marker.md) | Shared baseline RED marker |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-219 | Integrity | Inline units can't share a RED time | Finding on every case | Pack test |
| NFR-220 | Compatibility | Archived logs | Every archived log keeps its check result | Pack suite |

## API Summary

No API changes.

## Data Model Summary

A new build-log line form: `- RED: U1, U2 (shared baseline, {time})`.

## Component Interactions

```mermaid
flowchart LR
    M[build-log-mark.mjs --shared] --> L[build-log.md]
    L --> C[build-log-check.mjs]
    P[execution-plan.md] --> C
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Mark script and check | `ravintio-north-star/tests/shared-baseline.test.mjs` | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| ravintio-north-star/scripts/build-log-mark.mjs | HEAD | U1 |
| ravintio-north-star/scripts/build-log-check.mjs | HEAD | U1 |
| ravintio-north-star/standards/workflow-governance-standards.md | HEAD | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | ravintio-north-star/scripts/build-log-mark.mjs, ravintio-north-star/scripts/build-log-check.mjs, ravintio-north-star/tests/shared-baseline.test.mjs | 1 | U2 documents it | none |
| U2 living docs | U1 | ravintio-north-star/standards/workflow-governance-standards.md, docs/architecture-overview.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-097 | The execution plan sits beside the build log | The check flags the shared line |

## Open Questions

None.
