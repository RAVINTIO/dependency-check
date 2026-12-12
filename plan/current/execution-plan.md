# Execution Plan - bug-hunt-round-3

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000026-bug-hunt-round-3
**Version:** 0.3.3
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-017-score-rules.md](requirements/req-017-score-rules.md) | Point and score ranges, threshold checks, failed checks, and the integrity rule |
| [req-018-advisory-rules.md](requirements/req-018-advisory-rules.md) | Labels, withdrawn records, the fix range, version compare, and EPSS text |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-019 | Resilience | A failed check never ends the scan | 0 scan stops from a check that throws | Test runs a throwing check through `runScan` |
| NFR-020 | Integrity | Scores fit the contract | Every score an integer from 0 to 100 | Test with hostile point values |

## API Summary

The scanner exposes no HTTP API. The consumed APIs stay unchanged.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.osv.dev/v1/vulns/{id} | Advisory record, withdrawn records drop out (consumed) | Advisory rules |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`. The schema stays unchanged.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| package entry | scanner | score, decision, findings | score is now always an integer from 0 to 100 |

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|run checks, isolated| C[checks]
    C -->|records| OSV[OSV API]
    CLI -->|decide| S[score rules]
    CLI -->|write| R[scan report files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Outcome change: git and `file:` entries get info, not warn | `src/scanner/test/score.test.mjs` integrity cases | U1 |
| Outcome change: a check that throws no longer ends the scan | `src/scanner/test/scan.test.mjs` check failure cases | U1 |
| Outcome change: the fix comes from the containing range | `src/scanner/test/known-vulnerability.test.mjs` fix version cases | U2 |
| Outcome change: finding points cap at 100 | `src/scanner/test/known-vulnerability.test.mjs` KEV and EPSS cases | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/score.mjs | 0cad777 | U1 |
| src/scanner/lib/scan.mjs | 0cad777 | U1 |
| src/scanner/bin/dependency-check.mjs | 0cad777 | U1 |
| src/scanner/lib/checks/known-vulnerability.mjs | 0cad777 | U2 |
| src/scanner/lib/semver.mjs | 0cad777 | U2 |
| docs/usage.md | 0cad777 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/score.mjs, src/scanner/lib/scan.mjs, src/scanner/bin/dependency-check.mjs, src/scanner/test/score.test.mjs, src/scanner/test/scan.test.mjs, src/scanner/test/cli.test.mjs | 1 | none | none |
| U2 | none | src/scanner/lib/checks/known-vulnerability.mjs, src/scanner/lib/semver.mjs, src/scanner/test/known-vulnerability.test.mjs, src/scanner/test/semver.test.mjs | 1 | none | none |
| U3 | U1, U2 | docs/usage.md, src/scanner/docs/data-contract.md, docs/decisions-index.md, docs/architecture-overview.md | 2 | Documents the fixed behaviour | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-008 | npm never writes integrity for git, `file:`, or bundled entries | Such an entry with a hash still passes |

## Open Questions

None.
