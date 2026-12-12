# Design - 0000025-bug-hunt-round-2

## Feature
- Problem: the network clients mishandle odd answers and failures. Some lose the rate-limit stop, loop without end, leak the token, or retry a dead feed for every repo.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000024-bug-hunt-round-1-2026-12-12/` and code in `src/scanner/`)
- Feature ID: 0000025-bug-hunt-round-2
- Discovery: see `plan/current/discovery.md`
- Track: light

## Product Layer
- User stories:
  - US-014: As a repo owner, I get exit 3 on any GitHub rate limit, so that I know to wait and rerun.
  - US-015: As a repo owner, I get correct advisory data when OSV answers oddly, so that one bad record never downgrades a block.
  - US-016: As a repo owner, a dead EPSS or KEV feed costs one attempt per run, so that the scan stays fast.
- Acceptance criteria: each confirmed bug in discovery has a failing test that then passes. Each EDGE-OK case from the hunt has a regression test.
- Constraints: zero runtime dependencies. The report keeps `schemaVersion: 1`.
- Integrations: unchanged.

## Architecture Layer
- Latency target: 1,000 package versions scored in under 2 seconds with fake feeds, unchanged.
- Availability target: not applicable to a local CLI.
- Scalability target: no client reads a response body over 50,000,000 bytes. The repo list stops at 1,000 pages.
- Security: no error text holds the token, in any form undici prints.
- Data privacy: unchanged.
- Observability: a failed feed gives one info finding per package version, with a reason that names a timeout as a timeout.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner`: a shared body reader in `lib/body.mjs`, and fixes in `lib/github.mjs`, `lib/osv.mjs`, `lib/limit.mjs`, `lib/epss.mjs`, `lib/kev.mjs`, `lib/checks/known-vulnerability.mjs`, and `bin/dependency-check.mjs`.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`.
- Version: 0.3.2 (patch bump from 0.3.1)

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: the 16 confirmed bugs in discovery, G-1 to G-7, O-1 to O-5, and F-1 to F-4.
- In: S-1, S-4, S-5, the feed body caps, backlog 0000029, and regression tests for the EDGE-OK cases.
- Out: EPSS paging by `total`, a shared EPSS request across concurrent lookups, and relabelled OSV records. Each one needs an answer the code never gets today.
- Deferred: none.

## Assumptions
- GitHub sends `retry-after` on a secondary rate limit. Impact if wrong: a 403 without rate-limit headers still exits 2.
- OSV answers 404 for a withdrawn advisory. Impact if wrong: the repo keeps the current whole-repo warning.

## Risks
- Caching a feed failure for the run hides a feed that recovers mid-run. Likelihood low, impact low. The info finding names the failure.

## Dependencies
- Upstream: unchanged.
- Downstream: rounds 3 to 5 build on these fixes.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-014 - github-failure-paths | ravintio-implement | Rate limit, paging, record shape, and token fixes |
| REQ-015 - osv-failure-paths | ravintio-implement | Id filter, record shape, 404 records, and limiter guards |
| REQ-016 - feed-failure-paths | ravintio-implement | Run-wide failure cache, number parsing, and timeouts |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 09:53 AM UTC
