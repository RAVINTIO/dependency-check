# Execution Plan - campaign-fingerprints

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000125-campaign-fingerprints
**Version:** 0.97.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-188-campaign-fingerprints.md](requirements/req-188-campaign-fingerprints.md) | Campaign fingerprints |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-241 | Safety | No code runs, and the shape uses the capped tokenizer | 0 code runs | Unit test |
| NFR-242 | Cost | An npm package 30 days old or older | No tarball read for this rule | Unit test |

## API Summary

No API changes. The tarball summary gains `campaignFiles`.

## Data Model Summary

None.

## Component Interactions

```mermaid
flowchart LR
    P[npm packument] --> Y{package under 30 days?}
    Y -- no --> N[no tarball read]
    Y -- yes --> T[tarball summary]
    T --> F{read failed?}
    F -- yes --> I[info finding]
    F -- no --> S{shape in seed list?}
    S -- yes --> B[block 100]
    S -- no --> N2[no finding]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Summary field | `src/scanner/test/tarball.test.mjs` | U1 |
| More young tarball reads | `src/scanner/test/young-redirect.test.mjs`, `src/scanner/test/young-npm-malware.test.mjs`, `src/scanner/test/registry-identity.test.mjs` | U1 |
| Benchmark rule | `src/scanner/test/benchmark.test.mjs`, `src/scanner/test/corpus-audit.test.mjs` | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/campaigns.mjs | new | U1 |
| src/scanner/lib/campaigns.json | new | U1 |
| src/scanner/tools/campaign-shape.mjs | new | U1 |
| src/scanner/lib/tarball.mjs | 6b545f2 | U1 |
| src/scanner/lib/checks/registry-identity.mjs | 6b545f2 | U1 |
| src/scanner/tools/benchmark.mjs | 6b545f2 | U1 |
| docs/checks.md | 6b545f2 | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/campaigns.mjs, src/scanner/lib/campaigns.json, src/scanner/lib/tarball.mjs, src/scanner/lib/checks/registry-identity.mjs, src/scanner/tools/, src/scanner/test/, corpus.json | 1 | U2 documents it | none |
| U2 living docs | U1 | docs/checks.md, docs/capability-checks.md, docs/malware-benchmark.md, docs/usage.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-108 | A campaign reuses its code across copies | A rewritten copy passes |

## Open Questions

None.
