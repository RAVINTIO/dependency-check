# Execution Plan - strict-jsdoc-types

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000106-strict-jsdoc-types
**Version:** 0.82.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-171-strict-type-config.md](requirements/req-171-strict-type-config.md) | Strict type config and CI |
| [req-172-clean-strict-check.md](requirements/req-172-clean-strict-check.md) | Clean strict check |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-211 | Reliability | Behaviour | No test changes outcome | Clean-clone `npm test` |
| NFR-212 | Security | Supply chain | Exact pins and no lifecycle scripts in the CI install | Pack test |

## API Summary

The scanner exposes no HTTP API. No consumed endpoint changes.

## Data Model Summary

No data model changes.

## Component Interactions

```mermaid
flowchart LR
    CI[test.yml typecheck job] --> N[npm install --no-save]
    N --> T[tsc -p jsconfig.json]
    T --> S[src/ outside tests]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Config and CI pins | `src/scanner/test/typecheck-config.test.mjs` | U1 |
| Type fixes | full suite | U2, U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| jsconfig.json | new | U1 |
| .github/workflows/test.yml | HEAD | U1 |
| src/scanner/lib | HEAD | U2 |
| src/scanner/tools | HEAD | U3 |
| docs/mutation-testing.md | HEAD | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | jsconfig.json, .github/workflows/test.yml, src/scanner/test/typecheck-config.test.mjs | 1 | U2 and U3 need the config | none |
| U2 | U1 | src/scanner/lib | 2 | Needs the config | none |
| U3 | U1 | src/scanner/tools | 2 | Needs the config | none |
| U4 living docs | U2, U3 | docs/mutation-testing.md, README.md | 3 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-093 | Type fixes keep behaviour | A regression, caught by the suite |

## Open Questions

None.
