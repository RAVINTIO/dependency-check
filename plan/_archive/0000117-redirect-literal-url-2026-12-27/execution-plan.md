# Execution Plan - redirect-literal-url

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000117-redirect-literal-url
**Version:** 0.89.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-180-literal-redirect-url.md](requirements/req-180-literal-redirect-url.md) | Literal redirect URL |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-225 | Precision | Benign blocks in the live sample | 0 | Live study |
| NFR-226 | Recall | Siblings that match | 44 of 44 | Live study |

## API Summary

No API changes.

## Data Model Summary

The slim registry version gains `exportsMain: string | null`.

## Component Interactions

```mermaid
flowchart LR
    R[registry.mjs slim version] --> E[entryCandidates main and exportsMain]
    E --> C[registry-identity]
    T[tarball summary redirectFiles] --> C
    P[redirectsPage literal URL] --> T
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Pattern | `src/scanner/test/young-redirect.test.mjs` | U1 |
| Slim version | `src/scanner/test/registry.test.mjs` | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/capabilities.mjs | HEAD | U1 |
| src/scanner/lib/registry.mjs | HEAD | U2 |
| docs/capability-checks.md | HEAD | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/capabilities.mjs, src/scanner/test/young-redirect.test.mjs | 1 | U2 edits the same test file | none |
| U2 | U1 | src/scanner/lib/registry.mjs, src/scanner/lib/checks/registry-identity.mjs, src/scanner/test/young-redirect.test.mjs, src/scanner/test/registry.test.mjs | 2 | Shares a test file with U1 | none |
| U3 | U2 | src/scanner/test/fixtures/corpus/young-tarball-study.mjs | 3 | Measures U1 and U2 | none |
| U4 living docs | U3 | docs/capability-checks.md, docs/checks.md, docs/adr/0099-young-npm-redirect-block.md | 4 | Records U3 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-100 | Malware hard-codes its target | A redirect through a variable passes with a warning |

## Open Questions

None.
