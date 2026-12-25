# Execution Plan - redirect-sibling-check

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000113-redirect-sibling-check
**Version:** 0.87.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-178-redirect-sibling-study.md](requirements/req-178-redirect-sibling-study.md) | Redirect sibling study |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-221 | Safety | No package code runs | Bytes stay in memory | Review |
| NFR-222 | Repeatability | One command reruns the study | Live run | Live run |

## API Summary

No API changes.

## Data Model Summary

One JSON record per package: name, version, main, maintainers, created, install scripts, redirect files, verdict.

## Component Interactions

```mermaid
flowchart LR
    S[redirect-sibling-study.mjs] --> N[npm search and packuments]
    S --> T[tarball.mjs summary]
    S --> C[classify]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| `classify` | `src/scanner/test/redirect-sibling-study.test.mjs` | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/checks/registry-identity.mjs | HEAD | U1 |
| src/scanner/lib/tarball.mjs | HEAD | U1 |
| docs/provenance-checks.md | HEAD | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/test/fixtures/corpus/redirect-sibling-study.mjs, src/scanner/test/redirect-sibling-study.test.mjs | 1 | U2 records its output | none |
| U2 living docs | U1 | docs/provenance-checks.md, docs/adr/0099-young-npm-redirect-block.md | 2 | Records U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-098 | The npm search lists every package of the account | The study undercounts siblings |

## Open Questions

None.
