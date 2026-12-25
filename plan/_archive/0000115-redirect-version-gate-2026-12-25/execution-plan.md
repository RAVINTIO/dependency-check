# Execution Plan - redirect-version-gate

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000115-redirect-version-gate
**Version:** 0.88.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-179-wider-redirect-gate.md](requirements/req-179-wider-redirect-gate.md) | Wider redirect gate |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-223 | Precision | Benign matches in the live sample | 0 | Live study |
| NFR-224 | Recall | Siblings that block | 44 of 44 | Live check |

## API Summary

No API changes.

## Data Model Summary

No data model changes. The block reason text drops the version clause.

## Component Interactions

```mermaid
flowchart LR
    C[registry-identity] --> G{package under 30 days, 1 maintainer}
    G -->|yes| T[tarball summary]
    T --> B[block 80]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Gate change | `src/scanner/test/young-redirect.test.mjs` | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/checks/registry-identity.mjs | HEAD | U1 |
| src/scanner/test/fixtures/corpus/young-tarball-study.mjs | HEAD | U2 |
| docs/provenance-checks.md | HEAD | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/checks/registry-identity.mjs, src/scanner/test/young-redirect.test.mjs, src/scanner/test/fixtures/corpus/redirect-sibling-study.mjs, src/scanner/test/redirect-sibling-study.test.mjs | 1 | none | none |
| U2 | none | src/scanner/test/fixtures/corpus/young-tarball-study.mjs | 1 | none | none |
| U4 | none | src/scanner/lib/capabilities.mjs, src/scanner/test/young-redirect.test.mjs | 2 | The study in U2 found the false positives | none |
| U3 living docs | U1, U2, U4 | docs/provenance-checks.md, docs/checks.md, docs/adr/0099-young-npm-redirect-block.md | 3 | Records U1, U2, and U4 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-099 | The search sample stands for young single-maintainer packages | The false-positive rate is off |

## Open Questions

None.
