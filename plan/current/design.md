# Design - 0000094-swift-live-fixtures

## Feature
- Problem: the Swift stats client reads only the GitHub API, so a refused read costs every Swift reputation signal. Its tests use hand-written bodies.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000093-young-npm-malware-block-2026-12-19/` and code in `src/scanner/`)
- Feature ID: 0000094-swift-live-fixtures
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-151: As a Swift project owner, I get reputation findings when the GitHub API refuses the scanner.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: deps.dev projects and Go module records.

## Architecture Layer
- Latency target: two deps.dev reads per Swift repo, only after a failed GitHub read.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: the GitHub token goes only to the GitHub API base. deps.dev gets no token.
- Auth: none for deps.dev.
- Data classification: public package metadata.
- Observability: the existing reputation `info` finding when both sources fail.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `registry-data.mjs` gives `createSwiftStatsClient` a `depsDevUrl` option. On a thrown GitHub read it reads deps.dev.
- `test/fixtures/live/record-swift.mjs` records live deps.dev reads to `swift-depsdev.json`. `swift-live-fixtures.test.mjs` replays them.
- Data ownership: `scanner` owns the scan report files.
- Deployment: unchanged.
- API versioning: no schema change.
- Version: 0.71.0 to 0.72.0

## Rules

| Condition | Outcome |
|-----------|---------|
| GitHub answers | Use GitHub, no deps.dev read |
| GitHub answers 404 | Not found, no deps.dev read |
| GitHub read throws, deps.dev has a Go record | Earliest publish time, plus project stars and forks |
| GitHub read throws, deps.dev has none or fails | The GitHub error stands |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: a deps.dev fallback, a recorder, and replay tests.
- Out: replacing GitHub, and live GitHub fixtures.
- Deferred: none.

## Assumptions
- deps.dev keeps Go module records for Swift repos on GitHub. Impact if wrong: the GitHub error stands.

## Risks
- The deps.dev time is later than the repo creation, so an old repo can read as young. Likelihood medium, impact low. The no-stars warn also needs 0 stars and 0 forks.
- deps.dev lacks a small Swift repo. Likelihood medium, impact low. The GitHub error stands, as before.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-155 - Swift deps.dev fallback and live fixtures | ravintio-implement | Client fallback, recorder, and replay test |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 19 Dec 2026 @ 12:28 PM UTC
