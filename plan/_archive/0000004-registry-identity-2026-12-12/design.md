# Design - 0000004-registry-identity

## Feature
- Problem: The scanner trusts each lockfile entry. A repo owner cannot see a package that the registry lacks, a forged hash, or a brand-new version.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000028-bug-hunt-round-5-2026-12-12/` and code in `src/scanner/`)
- Feature ID: 0000004-registry-identity
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-026: As a repo owner, I get registry metadata for each package name in one scan, so that each version gets checked against its source.
  - US-027: As a repo owner, I see a block for a missing or forged entry, so that it stops.
  - US-028: As a repo owner, I see a warn for a brand-new version or package, so that I review it first.
- Acceptance criteria confirmed: 7 (AC-1 to AC-7 in `feature-brief.md`)
- Constraints: zero runtime dependencies. The GitHub token never goes to the registry.
- Integrations: the npm registry (`GET https://registry.npmjs.org/{name}`). OSV, EPSS, and KEV stay unchanged.

## Architecture Layer
- Latency target: each registry call times out after 30 seconds.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: one registry call per unique name per run, with at most 8 at once.
- Security: the registry needs no credential. Names from another registry never reach the public registry.
- Data privacy: no regulated data. The registry receives public package names only.
- Observability: a registry failure appears as an info finding on each affected package version.
- Cost boundary: not constrained. The registry is free.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner`: adds `lib/registry.mjs` and `lib/checks/registry-identity.mjs`, and wires them in `lib/scan.mjs`.
- Data ownership: `scanner` owns the scan report files. Findings gain a check id, `registry-identity`, and the report shape stays the same.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`, because no field changes.
- Version: 0.4.0 (minor bump from 0.3.5)

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: the registry client and the `registry-identity` check, with its skip rules.
- Out: typosquatting, dependency confusion, provenance, tarball contents, deprecated flags, and a CLI option for the age limits.
- Deferred: none.

## Assumptions
- The public npm registry is the source of truth for entries that resolve to it. Impact if wrong: a mirror entry gets an info finding and no identity check.

## Risks
- A packument exceeds the 50 MB body cap. Likelihood low, impact low. That name gets an info finding.
- The registry rate-limits a large scan. Likelihood medium, impact medium. The client stops after the first failure, and each package gets an info finding.
- A clock skew makes an old version look new. Likelihood low, impact low. A future date counts as age 0 and warns.

## Dependencies
- Upstream: npm registry, OSV API, FIRST EPSS API, CISA KEV catalogue, GitHub REST API.
- Downstream: roadmap rows 10 to 13 read the same packument.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-025 - registry-lookup | ravintio-implement | HTTP client with a cache, tested through an injected `fetch` |
| REQ-026 - identity-rules | ravintio-implement | Pure rules from a packument and a lockfile entry to findings |
| REQ-027 - age-rules | ravintio-implement | Pure rules from dates to findings |
| REQ-028 - scan-wiring | ravintio-implement | Wiring and test fakes |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 02:39 PM UTC
