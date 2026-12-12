# Execution Plan - bug-hunt-round-2

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000025-bug-hunt-round-2
**Version:** 0.3.2
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-014-github-failure-paths.md](requirements/req-014-github-failure-paths.md) | GitHub rate limits, repo list bounds, record checks, and token safety |
| [req-015-osv-failure-paths.md](requirements/req-015-osv-failure-paths.md) | OSV ids and bodies, withdrawn records, and limiter guards |
| [req-016-feed-failure-paths.md](requirements/req-016-feed-failure-paths.md) | Run-wide feed failures, strict scores, and timeout text |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-016 | Performance | Bounded network reads | 0 JSON bodies read past 50,000,000 bytes, and at most 1,000 repo list pages | Tests with a stub body and an endless list |
| NFR-017 | Security | Token kept out of errors | 0 token characters in stderr, reports, or reasons | Test with a token holding a newline and a space |
| NFR-018 | Performance | One attempt per dead feed | 1 request per feed per run after a failure | Test counts requests over 3 repos |

## API Summary

The scanner exposes no HTTP API. The consumed APIs stay unchanged.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/user/repos | Repo list, now bounded and checked (consumed) | GitHub failure paths |
| POST | https://api.osv.dev/v1/querybatch | Advisory ids, body capped (consumed) | OSV failure paths |
| GET | https://api.osv.dev/v1/vulns/{id} | Advisory record, 404 skips the record (consumed) | OSV failure paths |
| GET | https://api.first.org/data/v1/epss | EPSS scores, failure held for the run (consumed) | Feed failure paths |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`. The schema stays unchanged.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| repo entry | scanner | fullName, archived, status, reason | `archived` is now always boolean |

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET, bounded| GH[GitHub REST API]
    CLI -->|HTTPS POST and GET, capped| OSV[OSV API]
    CLI -->|HTTPS GET, once per run on failure| FEEDS[EPSS and KEV]
    CLI -->|write| R[scan report files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Exit code change: secondary rate limit exits 3 | `src/scanner/test/github.test.mjs`, `src/scanner/test/cli.test.mjs` rate limit cases | U2 |
| Body read change: the shared reader replaces `response.json()` | `src/scanner/test/github.test.mjs`, `osv.test.mjs`, `epss.test.mjs`, `kev.test.mjs` stub bodies | U1 to U4 |
| Retry change: a feed failure holds for the run | `src/scanner/test/kev.test.mjs` and `epss.test.mjs` retry-after-failure cases | U4 |
| Outcome change: a 404 record no longer fails the repo | `src/scanner/test/known-vulnerability.test.mjs` OSV failure cases | U3 |
| New test file | `src/scanner/test/body.test.mjs`. `npm test` globs `src/scanner/test/**/*.test.mjs`. | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/github.mjs | 09768ba | U2 |
| src/scanner/lib/scan.mjs | 09768ba | U2 |
| src/scanner/bin/dependency-check.mjs | 09768ba | U2 |
| src/scanner/lib/osv.mjs | 09768ba | U3 |
| src/scanner/lib/limit.mjs | 09768ba | U3 |
| src/scanner/lib/checks/known-vulnerability.mjs | 09768ba | U3 |
| src/scanner/lib/epss.mjs | 09768ba | U4 |
| src/scanner/lib/kev.mjs | 09768ba | U4 |
| src/scanner/docs/data-contract.md | 09768ba | U5 |
| docs/usage.md | 09768ba | U5 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/body.mjs, src/scanner/test/body.test.mjs | 1 | U2 to U4 call it | none |
| U2 | U1 | src/scanner/lib/github.mjs, src/scanner/lib/scan.mjs, src/scanner/bin/dependency-check.mjs, src/scanner/test/github.test.mjs, src/scanner/test/scan.test.mjs, src/scanner/test/cli.test.mjs | 2 | none | none |
| U3 | U1 | src/scanner/lib/osv.mjs, src/scanner/lib/limit.mjs, src/scanner/lib/checks/known-vulnerability.mjs, src/scanner/test/osv.test.mjs, src/scanner/test/limit.test.mjs, src/scanner/test/known-vulnerability.test.mjs | 2 | none | none |
| U4 | U1 | src/scanner/lib/epss.mjs, src/scanner/lib/kev.mjs, src/scanner/test/epss.test.mjs, src/scanner/test/kev.test.mjs | 2 | none | none |
| U5 living docs | U2, U3, U4 | src/scanner/docs/data-contract.md, docs/usage.md, docs/decisions-index.md, docs/architecture-overview.md | 3 | Documents the fixed behaviour | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-006 | GitHub sends `retry-after` on a secondary rate limit | A 403 without rate-limit headers still exits 2 |
| A-007 | OSV answers 404 for a withdrawn advisory | The repo keeps the whole-repo warning |

## Open Questions

None.
