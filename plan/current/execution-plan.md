# Execution Plan - exfiltration

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000122-exfiltration
**Version:** 0.94.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-185-exfiltration.md](requirements/req-185-exfiltration.md) | Exfiltration rule |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-235 | Safety | No code runs | Folding only | Review |
| NFR-236 | Cost | A version with no install script | No tarball read for this rule | Unit test |

## API Summary

No API changes. The tarball summary gains `exfiltratingInstallFiles: string[]`.

## Data Model Summary

None.

## Component Interactions

```mermaid
flowchart LR
    P[packument version] --> S{install script?}
    S -- no --> N[no finding]
    S -- yes --> T[tarball summary]
    T --> H{exfiltratingInstallFiles?}
    H -- yes --> B[block 100]
    H -- no --> N
    T -- read fails --> I[info finding]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Summary shape gains a field | `src/scanner/test/tarball.test.mjs` | U1 |
| Summary stubs | `src/scanner/test/obfuscated-install.test.mjs` | U1 |
| Benchmark rules | `src/scanner/test/benchmark.test.mjs` | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/capabilities.mjs | f331a6e | U1 |
| src/scanner/lib/tarball.mjs | f331a6e | U1 |
| src/scanner/lib/checks/registry-identity.mjs | f331a6e | U1 |
| src/scanner/tools/benchmark.mjs | f331a6e | U1 |
| docs/capability-checks.md | f331a6e | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/capabilities.mjs, src/scanner/lib/tarball.mjs, src/scanner/lib/checks/registry-identity.mjs, src/scanner/tools/benchmark.mjs, src/scanner/test/, corpus.json | 1 | U2 documents it | none |
| U2 living docs | U1 | docs/capability-checks.md, docs/malware-benchmark.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-105 | Malware names its secret source with same-file literals | A source built from the network passes |

## Open Questions

None.
