# Design - 0000088-live-fixture-verification

## Feature
- Problem: no test replays a live Go or Swift reputation body.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000087-parallel-registry-reads-2026-12-18/` and code in `src/scanner/`)
- Feature ID: 0000088-live-fixture-verification
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-146: As a maintainer, I rerun one script to record live Go reads, and the suite proves the client still parses them.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: deps.dev, from the recorder only.

## Architecture Layer
- Latency target: not constrained. The recorder runs by hand.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: the recorder sends no token and writes only public data.
- Auth: none.
- Data classification: public.
- Observability: the recorder prints each URL it reads.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `test/fixtures/live/record-go.mjs` records `go-depsdev.json`. `test/live-fixtures.test.mjs` replays it. No library code changes.
- Data ownership: `scanner` owns the fixtures.
- Deployment: unchanged.
- API versioning: unchanged.
- Version: 0.67.0 to 0.68.0

## Rules

| Condition | Outcome |
|-----------|---------|
| Recorder reads a package body | Keep `versions[].versionKey.version` and `versions[].publishedAt` |
| Recorder reads a project body | Keep `starsCount` and `forksCount` |
| Any live read fails | Exit 1 and write nothing |
| Replay reads a URL the fixture lacks | The fake fetch throws, so the test fails |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: the Go recorder, fixtures, and replay test.
- Out: Swift fixtures, and live reads in `npm test`.
- Deferred: none.

## Assumptions
- deps.dev keeps the fields the client reads. Impact if wrong: a recorder rerun shows the change.

## Risks
- Fixtures age while the live API changes. Likelihood medium, impact low. Each fixture names its record time, and the recorder reruns in one command.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-150 - Live fixture verification | ravintio-implement | Test and recorder script |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 18 Dec 2026 @ 02:44 AM UTC
