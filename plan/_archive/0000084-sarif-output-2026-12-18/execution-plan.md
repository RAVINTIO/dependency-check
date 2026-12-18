# Execution Plan - sarif-output

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000084-sarif-output
**Version:** 0.64.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-146-sarif-output.md](requirements/req-146-sarif-output.md) | One SARIF 2.1.0 file per scanned repo |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-173 | Reliability | Stable alerts | A rerun gives the same fingerprint for the same finding | Test that compares two builds |
| NFR-174 | Reliability | Stability | Every 0.63.0 report keeps its packages and decisions | The existing suite passes |

## API Summary

The scanner exposes no HTTP API.

## Data Model Summary

No change to the JSON report. A new SARIF file per scanned repo.

## Component Interactions

```mermaid
flowchart LR
    R[Scan report] --> S[sarif.mjs]
    S -->|write| F[stem-sarif-slug.sarif]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| The CLI prints a `SARIF:` line per scanned repo | `cli.test.mjs` tests that match stdout in full may need `--no-sarif` or the new line | U1 |
| New test file | `sarif-output.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/bin/dependency-check.mjs | b997d01 | U1 |
| src/scanner/lib/sbom.mjs | b997d01 | U1 |
| src/scanner/lib/sarif.mjs | new | U1 |
| src/scanner/test/sarif-output.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/sarif.mjs, src/scanner/bin/dependency-check.mjs, src/scanner/test/sarif-output.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/usage.md, docs/decisions-index.md, docs/architecture-overview.md, src/scanner/docs | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-075 | GitHub accepts a lockfile location at line 1 | The upload rejects the file |

## Open Questions

None.
