# Execution Plan - security-hardening

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000096-security-hardening
**Version:** 0.73.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-156-security-hardening.md](requirements/req-156-security-hardening.md) | Input path fixes (brief AC-1 to AC-3) |
| [req-157-outbound-hardening.md](requirements/req-157-outbound-hardening.md) | Outbound path fixes (brief AC-4 to AC-6) |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-193 | Reliability | Stability | Valid input gives the same result as in 0.72.0 | The existing suite passes |
| NFR-194 | Performance | Parse time | A 400k-character hostile sbt input parses in under 200 ms | Timed test |

## API Summary

The scanner exposes no HTTP API. No consumed endpoint changes.

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    P[Parsers] --> S[scan]
    S -->|O_NOFOLLOW| F[local lockfiles]
    S -->|redirect error| G[GitHub API]
    S --> C[http-cache] --> R[registries]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Stricter sbt parse | `sbt-classpath` tests keep valid fixtures | U1 |
| Symlink skip | `scan` local tests | U2 |
| Redirect init | Fake fetches that compare init objects | U4 |
| New test files | One per unit. The root `npm test` glob picks them up | U1 to U5 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/sbt-classpath.mjs | f73250f | U1 |
| src/scanner/test/sbt-redos.test.mjs | new | U1 |
| src/scanner/lib/scan.mjs | f73250f | U2 |
| src/scanner/lib/lockfile-search.mjs | f73250f | U2 |
| src/scanner/test/symlink-lockfile.test.mjs | new | U2 |
| src/scanner/lib/yarn-lock.mjs | f73250f | U3 |
| src/scanner/lib/cpp-ports.mjs | f73250f | U3 |
| src/scanner/lib/pubspec-lock.mjs | f73250f | U3 |
| src/scanner/lib/repo-archive.mjs | f73250f | U3 |
| src/scanner/test/url-encoding.test.mjs | new | U3 |
| src/scanner/lib/github.mjs | f73250f | U4 |
| src/scanner/lib/source-tree.mjs | f73250f | U4 |
| src/scanner/lib/registry-data.mjs | f73250f | U4 |
| src/scanner/bin/dependency-check.mjs | f73250f | U4 |
| src/scanner/test/token-redirect.test.mjs | new | U4 |
| src/scanner/lib/http-cache.mjs | f73250f | U5 |
| src/scanner/test/http-cache-cap.test.mjs | new | U5 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/sbt-classpath.mjs, src/scanner/test/sbt-redos.test.mjs | 1 | none | none |
| U2 | none | src/scanner/lib/scan.mjs, src/scanner/lib/lockfile-search.mjs, src/scanner/test/symlink-lockfile.test.mjs | 1 | none | none |
| U3 | none | src/scanner/lib/yarn-lock.mjs, src/scanner/lib/cpp-ports.mjs, src/scanner/lib/pubspec-lock.mjs, src/scanner/lib/repo-archive.mjs, src/scanner/test/url-encoding.test.mjs | 1 | none | none |
| U4 | none | src/scanner/lib/github.mjs, src/scanner/lib/source-tree.mjs, src/scanner/lib/registry-data.mjs, src/scanner/bin/dependency-check.mjs, src/scanner/test/token-redirect.test.mjs | 1 | none | none |
| U5 | none | src/scanner/lib/http-cache.mjs, src/scanner/test/http-cache-cap.test.mjs | 1 | none | none |
| U6 living docs | U1, U2, U3, U4, U5 | docs/checks.md, docs/usage.md, docs/decisions-index.md, docs/adr/0091-security-hardening.md | 2 | Documents U1 to U5 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-084 | Node 22 supports `O_NOFOLLOW` on Linux and macOS | An `lstat` check replaces it |

## Open Questions

None.
