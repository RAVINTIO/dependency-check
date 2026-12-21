# Execution Plan - young-npm-no-install-script

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000109-young-npm-no-install-script
**Version:** 0.84.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-175-young-redirect-block.md](requirements/req-175-young-redirect-block.md) | Young redirect block |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-215 | Accuracy | False positives | 0 of 396 study packages | Study script |
| NFR-216 | Security | Safety | No package code runs | Code read |

## API Summary

The scanner exposes no HTTP API. It reads the existing npm tarball endpoint.

## Data Model Summary

`TarballSummary` gains `redirectFiles: string[]`.

## Component Interactions

```mermaid
flowchart LR
    RI[registry-identity] -->|gate holds| TC[tarball client]
    TC --> S[summariseTar]
    S --> C[redirectsPage]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Redirect pattern and summary | `young-redirect.test.mjs` | U1 |
| Check rule and wiring | `young-redirect.test.mjs` | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/capabilities.mjs | HEAD | U1 |
| src/scanner/lib/tarball.mjs | HEAD | U1 |
| src/scanner/lib/checks/registry-identity.mjs | HEAD | U2 |
| src/scanner/lib/scan/checks.mjs | HEAD | U2 |
| docs/checks.md | HEAD | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/capabilities.mjs, src/scanner/lib/tarball.mjs, src/scanner/test/young-redirect.test.mjs | 1 | U2 reads its summary field | none |
| U2 | U1 | src/scanner/lib/checks/registry-identity.mjs, src/scanner/lib/registry.mjs, src/scanner/lib/scan/checks.mjs, src/scanner/test/young-redirect.test.mjs, src/scanner/test/registry.test.mjs, src/scanner/test/fixtures/corpus/young-tarball-study.mjs | 2 | Needs U1 | none |
| U3 living docs | U2 | docs/checks.md, docs/capability-checks.md, docs/provenance-checks.md, docs/usage.md | 3 | Documents U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-095 | The entry is `main` or `index.js` | A redirect in another file passes |

## Open Questions

None.
