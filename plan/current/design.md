# Design - 0000028-bug-hunt-round-5

## Feature
- Problem: across modules, the scanner loses results and treats one package two ways. A late rate limit drops found blocks, and a feed fault or crafted name changes decisions.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000027-bug-hunt-round-4-2026-12-12/` and code in `src/scanner/`)
- Feature ID: 0000028-bug-hunt-round-5
- Discovery: see `plan/current/discovery.md`
- Track: light

## Product Layer
- User stories:
  - US-023: As a CI owner, I get the blocks found before a rate limit, so that a late limit never hides a block.
  - US-024: As a repo owner, I see one decision for one package version in every repo of a run.
  - US-025: As a repo owner, I trust that each package name and version in the report is a real npm name and version.
- Acceptance criteria: each confirmed bug in scope has a failing test that then passes. Each EDGE-OK case from the hunt has a regression test.
- Constraints: zero runtime dependencies. The report keeps `schemaVersion: 1`.
- Integrations: unchanged.

## Architecture Layer
- Latency target: 20,000 package versions scan in under 3 seconds with fake feeds.
- Availability target: not applicable to a local CLI.
- Scalability target: unchanged.
- Security: a crafted name or version skips the repo, so no package escapes the advisory lookup.
- Data privacy: unchanged.
- Observability: a partial report names the rate limit in stderr.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner`: fixes in `lib/scan.mjs`, `bin/dependency-check.mjs`, `lib/lockfile.mjs`, `lib/osv.mjs`, `lib/epss.mjs`, `lib/checks/known-vulnerability.mjs`, and `lib/report.mjs`.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`.
- Version: 0.3.5 (patch bump from 0.3.4)

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: E-1 to E-5 and D-1 to D-6. D-1 and E-5 share one fix, and so do E-2 and D-4.
- In: regression tests for the EDGE-OK cases.
- Out: E-6, an `info` label on a weighted LOW advisory. The decision follows the points, as the usage doc says.
- Out: E-7, exit 0 when every repo skips, and E-8, workspace dependencies as direct. Each one goes to the backlog.
- Out: D-7. The usage doc already covers every rate limit form, and ADR-0014 records the third form.
- Deferred: none.

## Assumptions
- A lockfile entry with no `version` or an odd name comes from a damaged or crafted lockfile. Impact if wrong: a real repo skips, and its reason names the entry.

## Risks
- A partial report can read as a full scan. Likelihood low, impact medium. Stderr names the rate limit, and the exit code shows it unless a block decides.

## Dependencies
- Upstream: unchanged.
- Downstream: the remaining roadmap rows build on these fixes.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-021 - partial-results | ravintio-implement | Partial report on a late rate limit, and local open errors as skips |
| REQ-022 - package-identity | ravintio-implement | Name and version checks in the lockfile parser |
| REQ-023 - advisory-consistency | ravintio-implement | Per-package 404 rule, the 404 cache, and cached EPSS scores |
| REQ-024 - hidden-characters | ravintio-implement | Bidi, invisible, and tag characters in the Markdown report |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 10:46 AM UTC
