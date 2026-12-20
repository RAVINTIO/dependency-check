# Design - 0000100-module-split

## Feature
- Problem: `scan.mjs` and `registry-data.mjs` each hold several concerns.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000093-young-npm-malware-block-2026-12-19/` and code in `src/scanner/`)
- Feature ID: 0000100-module-split
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-157: As a maintainer, I find and change one concern in one small module.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero dependencies, same export names and paths.
- Integrations: unchanged.

## Architecture Layer
- Latency target: unchanged.
- Availability target: not applicable. Recorded in scope.
- Scalability target: unchanged.
- Security: no logic change. The symlink and size guards move with the lockfile read.
- Auth: unchanged.
- Data classification: unchanged.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `lib/scan/local.mjs`, `lib/scan/sources.mjs`, `lib/scan/allowlist.mjs`, `lib/scan/checks.mjs`, and per-ecosystem files under `lib/registry-data/`.
- Tests: the existing suite, unchanged.
- Data ownership: `scanner` owns the scan report files.
- Deployment: unchanged.
- API versioning: no schema change.
- Version: 0.76.0 to 0.77.0

## Rules

| Condition | Outcome |
|-----------|---------|
| An export moves | The old file re-exports it under the same name |
| A move would form a cycle | Shared helpers move to a leaf module |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: `scan.mjs` and `registry-data.mjs`.
- Out: the other large modules.
- Deferred: none.

## Assumptions
- Pure moves keep behaviour. Impact if wrong: the suite fails.

## Risks
- An import cycle breaks module load. Likelihood medium, impact low. The suite fails at once.
- A test reaches a private helper by path. Likelihood low, impact low. Re-exports keep paths.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-162 - Module split | ravintio-implement | Two parallel move units |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 08:07 PM UTC
