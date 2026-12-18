# Execution Plan - malicious-corpus-audit

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000089-malicious-corpus-audit
**Version:** 0.69.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-151-malicious-corpus-audit.md](requirements/req-151-malicious-corpus-audit.md) | Corpus recorder, audit, and backlog entries |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-184 | Security | No corpus code | The audit fetches no corpus tarball | The audit passes `sourceDiff: false` and `capabilityDiff: false` |
| NFR-185 | Reliability | Offline suite | The corpus test sends no network read | Test |

## API Summary

The scanner exposes no HTTP API.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `https://osv-vulnerabilities.storage.googleapis.com/{ecosystem}/modified_id.csv` | Ids by modified time (consumed by the recorder) | Corpus |
| GET | `https://osv-vulnerabilities.storage.googleapis.com/{ecosystem}/{id}.json` | One OSV record (consumed by the recorder) | Corpus |

## Data Model Summary

No change to the report. A new corpus file.

## Component Interactions

```mermaid
flowchart LR
    R[record-corpus.mjs] -->|GET| O[OSV bucket]
    R -->|write| F[malicious-corpus.json]
    A[audit.mjs] -->|runScan| S[scanner checks]
    T[corpus-audit.test.mjs] -->|classify| A
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `corpus-audit.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/scan.mjs | 7f5c752 | U1 |
| src/scanner/test/fixtures/corpus/record-corpus.mjs | new | U1 |
| src/scanner/test/fixtures/corpus/audit.mjs | new | U1 |
| src/scanner/test/corpus-audit.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/test/fixtures/corpus/record-corpus.mjs, src/scanner/test/fixtures/corpus/malicious-corpus.json, src/scanner/test/fixtures/corpus/audit.mjs, src/scanner/test/corpus-audit.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/checks.md, docs/decisions-index.md, docs/architecture-overview.md, plan/backlog/ | 2 | Documents U1 and files its misses | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-080 | The newest OSV malware records stand for malware a scan meets before its advisory | The audit misjudges the gap size |

## Open Questions

None.
