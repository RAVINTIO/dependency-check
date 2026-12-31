# Execution Plan - js-analyser-core

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000119-js-analyser-core
**Version:** 0.91.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-182-js-analyser-core.md](requirements/req-182-js-analyser-core.md) | Behaviour analyser core |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-229 | Safety | No code runs | No eval or Function | Review |
| NFR-230 | Speed | A 5 MB file | Under 1 second | Unit test |

## API Summary

No API changes.

## Data Model Summary

Tokens: `{ type: 'str' | 'tpl' | 'name' | 'num' | 'punct', value }`.

## Component Interactions

```mermaid
flowchart LR
    T[source text] --> K[tokenize]
    K --> C[constants]
    K --> F[foldAt]
    C --> F
    F --> R[rules]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Folder | `src/scanner/test/js-fold.test.mjs` | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/capabilities.mjs | HEAD | U1 |
| docs/capability-checks.md | HEAD | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/js-fold.mjs, src/scanner/test/js-fold.test.mjs | 1 | U2 documents it | none |
| U2 living docs | U1 | docs/capability-checks.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-102 | Malware builds strings from literals in one file | The folder yields no value |

## Open Questions

None.
