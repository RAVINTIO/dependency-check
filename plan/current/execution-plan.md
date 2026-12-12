# Execution Plan - bug-hunt-round-4

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000027-bug-hunt-round-4
**Version:** 0.3.4
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-019-report-writer.md](requirements/req-019-report-writer.md) | File mode, exclusive create, unique names, cleanup, and Markdown escapes |
| [req-020-cli-exit-rules.md](requirements/req-020-cli-exit-rules.md) | Pipe errors, path checks, and early option checks |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-021 | Security | Report files stay private and never replace a file | Mode 0600, 0 replaced files | Test with a planted link and a name clash |
| NFR-022 | Correctness | The exit code follows the scan | 0 wrong exit codes from a closed pipe or a bad path | Test spawns the CLI with a closed pipe |

## API Summary

The scanner exposes no HTTP API. The consumed APIs stay unchanged.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | none | No API change | none |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`. The schema stays unchanged.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| scan report files | scanner | stem, mode | a pair shares one stem, with a `-n` suffix on a clash |

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|check options, create folder| O[output folder]
    CLI -->|scan| S[runScan]
    S -->|check folder| P[local path]
    CLI -->|write, exclusive, 0600| R[scan report files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Outcome change: a missing `--path` folder exits 2 | `src/scanner/test/scan.test.mjs` local source cases | U2 |
| Outcome change: a repeated `--out` exits 2 | `src/scanner/test/cli.test.mjs` flag cases | U2 |
| Outcome change: the Markdown escapes more characters | `src/scanner/test/report.test.mjs` Markdown cases | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/report.mjs | 3e424f2 | U1 |
| src/scanner/lib/scan.mjs | 3e424f2 | U2 |
| src/scanner/bin/dependency-check.mjs | 3e424f2 | U2 |
| docs/usage.md | 3e424f2 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/report.mjs, src/scanner/test/report.test.mjs | 1 | none | none |
| U2 | none | src/scanner/lib/scan.mjs, src/scanner/bin/dependency-check.mjs, src/scanner/test/scan.test.mjs, src/scanner/test/cli.test.mjs | 1 | none | none |
| U3 | U1, U2 | docs/usage.md, src/scanner/docs/data-contract.md, docs/decisions-index.md, docs/architecture-overview.md | 2 | Documents the fixed behaviour | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-009 | The output folder sits on a file system that supports hard links | The write fails with exit 2 and a clear error |

## Open Questions

None.
