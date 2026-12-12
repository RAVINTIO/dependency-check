# Execution Plan - bug-hunt-round-1

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000024-bug-hunt-round-1
**Version:** 0.3.1
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-011-lockfile-shapes.md](requirements/req-011-lockfile-shapes.md) | Valid lockfile shapes, segment matching, and merged duplicates |
| [req-012-safe-lockfile-reads.md](requirements/req-012-safe-lockfile-reads.md) | Size and type checks before reads, and safe reasons |
| [req-013-advisory-shapes.md](requirements/req-013-advisory-shapes.md) | Odd advisory records and exploit field display |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-013 | Resilience | Odd input never ends the scan | 0 uncaught errors across the hunt's odd inputs | Tests run each odd input through `runScan` or the check |
| NFR-014 | Security | Safe reasons | Every `LockfileError` reason under 200 characters with 0 control characters | Test with a 1,000-character hostile value |
| NFR-015 | Performance | Bounded reads | 0 reads of a lockfile over 50,000,000 bytes | Test checks the reader stops at the cap |

## API Summary

The scanner exposes no HTTP API. The consumed APIs stay unchanged.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/repos/{owner}/{repo}/contents/package-lock.json | Lockfile body, now read up to the cap (consumed) | Safe reads |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| package entry | scanner | name, version, direct, dev, depth | one per name and version in a repo |

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|stat and read| L[local package-lock.json]
    CLI -->|HTTPS GET, capped| GH[GitHub REST API]
    CLI -->|write| R[scan report files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change: duplicate versions merge | `src/scanner/test/lockfile.test.mjs:42` | U1 |
| Error text change: safe reasons | `src/scanner/test/lockfile.test.mjs:99`, `:108`, `:149`, `:153`, `:160`, `:201` | U1 |
| Read path change: `fetchLockfile` reads a stream | `src/scanner/test/github.test.mjs:214` | U2 |
| Read path change: local `stat` before read | `src/scanner/test/scan.test.mjs` local `--path` tests | U2 |
| Output change: `kev` false without CVEs | `src/scanner/test/known-vulnerability.test.mjs:123`, `:603` | U3 |
| New test file | none found. `npm test` globs `src/scanner/test/**/*.test.mjs`. | U1, U2, U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/lockfile.mjs | 0c4d746 | U1 |
| src/scanner/test/lockfile.test.mjs | 0c4d746 | U1 |
| src/scanner/lib/scan.mjs | 7ab0c8a | U2 |
| src/scanner/lib/github.mjs | 0c4d746 | U2 |
| src/scanner/test/scan.test.mjs | 7ab0c8a | U2 |
| src/scanner/test/github.test.mjs | 0c4d746 | U2 |
| src/scanner/lib/checks/known-vulnerability.mjs | 7ab0c8a | U3 |
| src/scanner/test/known-vulnerability.test.mjs | 7ab0c8a | U3 |
| src/scanner/docs/data-contract.md | 7ab0c8a | U4 |
| docs/usage.md | 7ab0c8a | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/lockfile.mjs, src/scanner/test/lockfile.test.mjs, src/scanner/test/fixtures/lockfile/ | 1 | none | none |
| U2 | none | src/scanner/lib/scan.mjs, src/scanner/lib/github.mjs, src/scanner/test/scan.test.mjs, src/scanner/test/github.test.mjs | 1 | none | none |
| U3 | none | src/scanner/lib/checks/known-vulnerability.mjs, src/scanner/test/known-vulnerability.test.mjs | 1 | none | none |
| U4 living docs | U1, U2, U3 | src/scanner/docs/data-contract.md, docs/usage.md | 2 | Documents the fixed behaviour | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-005 | npm writes `name` and `version` as strings in every lockfile | The scanner refuses a real lockfile with a clear reason |

## Open Questions

None.
