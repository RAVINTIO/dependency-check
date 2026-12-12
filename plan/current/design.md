# Design - 0000026-bug-hunt-round-3

## Feature
- Problem: the score and advisory rules trust their inputs. Odd points, thresholds, labels, ranges, or check failures give wrong decisions or end the scan.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000025-bug-hunt-round-2-2026-12-12/` and code in `src/scanner/`)
- Feature ID: 0000026-bug-hunt-round-3
- Discovery: see `plan/current/discovery.md`
- Track: light

## Product Layer
- User stories:
  - US-017: As a repo owner, I get a valid score and decision for every package, so that no odd value skews it.
  - US-018: As a repo owner, I see one failed check as a finding, so that the scan goes on.
  - US-019: As a repo owner, I get the right severity and fix from each OSV record, so that no block falls to a warn.
- Acceptance criteria: each confirmed bug in discovery has a failing test that then passes. Each EDGE-OK case from the hunt has a regression test.
- Constraints: zero runtime dependencies. The report keeps `schemaVersion: 1`.
- Integrations: unchanged.

## Architecture Layer
- Latency target: 1,000 package versions scored in under 2 seconds with fake feeds, unchanged.
- Availability target: not applicable to a local CLI.
- Scalability target: unchanged.
- Security: a non-registry source gets an info finding, not a false warn.
- Data privacy: unchanged.
- Observability: a failed check gives a `warn` finding that names the check.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner`: fixes in `lib/score.mjs`, `lib/scan.mjs`, `bin/dependency-check.mjs`, `lib/checks/known-vulnerability.mjs`, and `lib/semver.mjs`.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`.
- Version: 0.3.3 (patch bump from 0.3.2)

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: the 11 confirmed bugs in discovery, S-1 to S-6 and A-1 to A-5.
- In: regression tests for the EDGE-OK cases.
- Out: a rule for non-registry `resolved` URLs, and integrity hash strength. Each one is a new check, not a fix.
- Deferred: none.

## Assumptions
- npm never writes integrity for git, `file:`, or bundled entries. Impact if wrong: such an entry with a hash still passes.

## Risks
- Turning a check failure into a finding hides a real crash in a long report. Likelihood low, impact medium. The finding names the check and the error type.

## Dependencies
- Upstream: unchanged.
- Downstream: rounds 4 and 5 build on these fixes.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-017 - score-rules | ravintio-implement | Point, threshold, check isolation, and integrity rule fixes |
| REQ-018 - advisory-rules | ravintio-implement | Label, withdrawn record, fix range, semver, and EPSS text fixes |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 10:12 AM UTC
