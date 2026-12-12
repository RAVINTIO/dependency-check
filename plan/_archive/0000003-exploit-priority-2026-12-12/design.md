# Design - 0000003-exploit-priority

## Feature
- Problem: The scanner weighs an advisory by its severity label alone, so an exploited advisory looks like any other.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000002-known-vulnerabilities-2026-12-12/` and code in `src/scanner/`)
- Feature ID: 0000003-exploit-priority
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-008: As a repo owner, I get EPSS and KEV data for each advisory CVE in one scan, so that exploited issues stand out.
  - US-009: As a repo owner, I see a KEV-listed advisory block and a likely exploit weigh more, so that I fix those first.
  - US-010: As a repo owner, I see the EPSS score, the KEV flag, and any breaking fix, so that I can plan the upgrade.
- Acceptance criteria confirmed: 7 (AC-1 to AC-7 in `feature-brief.md`)
- Constraints: zero runtime dependencies. The GitHub token never goes to EPSS, KEV, or OSV.
- Integrations: FIRST EPSS API (`GET /data/v1/epss`), the CISA KEV catalogue on `raw.githubusercontent.com`, and OSV unchanged.

## Architecture Layer
- Latency target: 1,000 package versions scored in under 2 seconds with fake feeds.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: one EPSS call per 100 unique CVEs, one KEV download per run, and at most 8 OSV record fetches at once.
- Security: EPSS and KEV need no credential. The clients send CVE ids only.
- Data privacy: no regulated data. EPSS receives public CVE ids, never package or repo names.
- Observability: an EPSS or KEV failure appears as an info finding on each affected package version.
- Cost boundary: not constrained. Both feeds are free.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner`: adds `lib/epss.mjs`, `lib/kev.mjs`, and `lib/limit.mjs`, and extends `lib/checks/known-vulnerability.mjs` and `scan.mjs`.
- Data ownership: `scanner` owns the scan report files. The `advisory` object gains `cves`, `epss`, `kev`, and `breakingFix`.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`, because the change is additive.
- Version: 0.3.0 (minor bump from 0.2.0)

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: EPSS and KEV clients with caches and timeouts. Exploit weighting and the breaking-fix flag. New advisory fields in both reports. The OSV record fetch cap.
- Out: reachability, CVSS vector scoring, and exploit data for advisories with no CVE.
- Deferred: none.

## Assumptions
- OSV records name their CVE as the id or an alias. Impact if wrong: that advisory keeps its OSV weight alone.

## Risks
- The KEV file moves or changes shape. Likelihood low, impact medium. A failure becomes an info finding, and the OSV weight stays.
- EPSS changes its response shape. Likelihood low, impact medium. The same fallback applies.

## Dependencies
- Upstream: FIRST EPSS API, CISA KEV catalogue on GitHub, OSV API, GitHub REST API.
- Downstream: roadmap row 12 adds reachability to these findings.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-008 - exploit-data | ravintio-implement | HTTP clients with caches, tested through an injected `fetch` |
| REQ-009 - exploit-weighting | ravintio-implement | Pure mapping from exploit data to findings, plus the fetch cap |
| REQ-010 - exploit-reporting | ravintio-implement | Scan wiring and report fields |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 08:49 AM UTC
