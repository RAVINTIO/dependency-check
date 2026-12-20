# Design - 0000098-coverage-gap-tests

## Feature
- Problem: fourteen modules sit under 85% branch coverage, and most parse untrusted input.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000093-young-npm-malware-block-2026-12-19/` and code in `src/scanner/`)
- Feature ID: 0000098-coverage-gap-tests
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-155: As a maintainer, I trust that each registry and lockfile branch has a test that fails when it breaks.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero dependencies, no live calls.
- Integrations: none.

## Architecture Layer
- Latency target: the suite stays under its current run time plus 10%.
- Availability target: not applicable. Recorded in scope.
- Scalability target: unchanged.
- Security: tests cover hostile names and oversized bodies.
- Auth: none.
- Data classification: test fixtures only.
- Observability: coverage and mutation reports.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: four new test files, one per batch.
- Tests: `coverage-registry-info`, `coverage-cpp`, `coverage-registry-data`, and `coverage-misc`.
- Data ownership: `scanner` owns the scan report files.
- Deployment: unchanged.
- API versioning: no schema change.
- Version: 0.74.0 to 0.75.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A test finds a defect | Fix it in the same unit, with a test |
| A branch cannot run | Record it in the docs with its reason |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: tests for the fourteen modules, and fixes for defects they find.
- Out: refactors.
- Deferred: none.

## Assumptions
- Most gaps handle bad registry answers. Impact if wrong: unreachable branches.

## Risks
- A new test passes on broken code. Likelihood medium, impact medium. The mutation runner checks each module.
- The suite slows down. Likelihood low, impact low. Tests use fakes only.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-160 - Coverage gap tests | ravintio-implement | Tests in four parallel batches |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 07:37 PM UTC
