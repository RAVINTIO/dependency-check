# Execution Plan - mutation-reports-config

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000105-mutation-reports-config
**Version:** 0.81.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-168-config-thresholds.md](requirements/req-168-config-thresholds.md) | Config and thresholds |
| [req-169-mutation-reports.md](requirements/req-169-mutation-reports.md) | Mutation reports |
| [req-170-disable-comments.md](requirements/req-170-disable-comments.md) | Disable comments |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-209 | Security | Safe HTML | Every value escaped, and a CSP blocks outside loads | Unit test |
| NFR-210 | Reliability | Isolation | Reports land only under the report folder inside the repo | Unit test |

## API Summary

The scanner exposes no HTTP API. No consumed endpoint changes.

## Data Model Summary

`reports/mutation/mutation.json` follows mutation-testing-report-schema version 2. `mutate.config.json` keys: `mutate`, `tests`, `mutators`, `excludeMutators`, `thresholds`, `timeoutMs`, `jobs`, `incremental`, `reporters`, `reportDir`.

## Component Interactions

```mermaid
flowchart LR
    CFG[config.mjs] --> C[mutate.mjs]
    D[directives.mjs] --> C
    C --> R[reporters.mjs]
    R --> F[reports/mutation/]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Directive reader | `mutate-directives.test.mjs` | U1 |
| Reporters | `mutate-reporters.test.mjs` | U2 |
| Config | `mutate-config.test.mjs` | U3 |
| Wiring | `mutate.test.mjs` | U4 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/tools/mutate/directives.mjs | new | U1 |
| src/scanner/tools/mutate/reporters.mjs | new | U2 |
| src/scanner/tools/mutate/config.mjs | new | U3 |
| src/scanner/tools/mutate.mjs | 3c7d1a4 | U4 |
| src/scanner/tools/mutate/tokenise.mjs | 3c7d1a4 | U4 |
| docs/mutation-testing.md | 3c7d1a4 | U5 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/tools/mutate/directives.mjs, src/scanner/test/mutate-directives.test.mjs | 1 | none | none |
| U2 | none | src/scanner/tools/mutate/reporters.mjs, src/scanner/test/mutate-reporters.test.mjs | 1 | none | none |
| U3 | none | src/scanner/tools/mutate/config.mjs, src/scanner/test/mutate-config.test.mjs | 1 | none | none |
| U4 | U1, U2, U3 | src/scanner/tools/mutate.mjs, src/scanner/tools/mutate/tokenise.mjs, src/scanner/test/mutate.test.mjs, .gitignore | 2 | Wires U1 to U3 | none |
| U5 living docs | U4 | docs/mutation-testing.md, docs/manifest/mutation-testing.md.yml | 3 | Documents U4 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-092 | Stryker's comment syntax suits maintainers | A second syntax to learn |

## Open Questions

None.
