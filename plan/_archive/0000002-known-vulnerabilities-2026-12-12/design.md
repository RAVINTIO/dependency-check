# Design - 0000002-known-vulnerabilities

## Feature
- Problem: The scanner can't tell the repo owner which package versions have known advisories or are malicious.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000001-scan-skeleton-2026-12-12/` and code in `src/scanner/`)
- Feature ID: 0000002-known-vulnerabilities
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-005: As a repo owner, I get the OSV advisories for every package version in one scan, so that no known issue escapes.
  - US-006: As a repo owner, I see a finding per advisory with a severity-based decision, so that malicious and critical packages block.
  - US-007: As a repo owner, I see the advisory id, aliases, and fix version in the report, so that I know how to fix it.
- Acceptance criteria confirmed: 6 (AC-1 to AC-6 in `feature-brief.md`)
- Constraints: zero runtime dependencies. The GitHub token never goes to OSV.
- Integrations: OSV API (`POST /v1/querybatch`, `GET /v1/vulns/{id}`), GitHub REST API unchanged.

## Architecture Layer
- Latency target: 1,000 package versions scored in under 2 seconds with a fake OSV.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: one batch call per 1,000 unique package versions, one record fetch per unique advisory per run.
- Security: OSV needs no credential. The client sends package names and versions only.
- Data privacy: no regulated data. OSV receives public package names and versions, never repo names.
- Observability: an OSV failure appears as a finding on each affected package version.
- Cost boundary: not constrained. The OSV API is free.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner`: adds `lib/osv.mjs`, `lib/semver.mjs`, and `lib/checks/known-vulnerability.mjs`, and extends `score.mjs`, `scan.mjs`, and `report.mjs`.
- Data ownership: `scanner` owns the scan report files. Findings gain an optional `advisory` object.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`, because the change is additive.
- Version: 0.2.0 (minor bump from 0.1.0)

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: OSV client with batch, paging, record fetch, cache, and timeout. The optional `prepare` step. The `known-vulnerability` check. The `advisory` object in both reports.
- Out: EPSS, CISA KEV, breaking-change flags, reachability, direct NVD queries, and an availability target.
- Deferred: CVSS vector scoring for advisories without a GitHub severity. It blocks finer scoring of those advisories until a later row adds it.

## Assumptions
- GitHub-reviewed OSV records carry `database_specific.severity`. Impact if wrong: those advisories warn at 20 points as unknown.

## Risks
- OSV changes its response shape. Likelihood low, impact medium. Fixtures come from live records, and a parse failure becomes a warn finding.
- A large account sends many batch calls. Likelihood low, impact low. The cache dedupes across repos.

## Dependencies
- Upstream: OSV API, GitHub REST API.
- Downstream: roadmap row 3 adds EPSS and KEV weights to these findings.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-005 - osv-lookup | ravintio-implement | HTTP client with batching, tested through an injected `fetch` |
| REQ-006 - vulnerability-findings | ravintio-implement | Pure mapping from records to findings |
| REQ-007 - advisory-reporting | ravintio-implement | Report and scan wiring changes |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 02:53 AM UTC
