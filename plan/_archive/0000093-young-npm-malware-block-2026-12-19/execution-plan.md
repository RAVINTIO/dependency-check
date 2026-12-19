# Execution Plan - young-npm-malware-block

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000093-young-npm-malware-block
**Version:** 0.71.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-154-young-npm-malware-block.md](requirements/req-154-young-npm-malware-block.md) | A young single-maintainer npm package with an install script blocks |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-188 | Reliability | Precision | The rule matches at most 10% of young single-maintainer packages in the study | The study script output |
| NFR-189 | Performance | Request cost | No new request | Test that counts requests |
| NFR-190 | Reliability | Stability | Every 0.70.0 form keeps its decisions apart from the new rule | The existing suite passes |

## API Summary

The scanner exposes no HTTP API. The rule reads the packument the check already fetches.

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    P[npm packument] --> I[registry-identity check]
    I --> R[young malware rule]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New block in `identityFindings` | `registry-identity.test.mjs` asserts the age warns. Its fixtures carry no maintainer count, so the rule stays silent | U1 |
| Scan decisions | `scan.test.mjs` npm fixtures may hold young versions with scripts | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/checks/registry-identity.mjs | 1d78bc1 | U1 |
| src/scanner/test/young-npm-malware.test.mjs | new | U1 |
| src/scanner/test/fixtures/corpus/young-study.mjs | new | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/checks/registry-identity.mjs, src/scanner/test/young-npm-malware.test.mjs | 1 | none | none |
| U2 | none | src/scanner/test/fixtures/corpus/young-study.mjs | 1 | none | none |
| U3 living docs | U1 | docs/checks.md, docs/decisions-index.md, docs/architecture-overview.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-082 | npm lists the maintainers of a package in its packument | The rule never fires |

## Open Questions

None.
