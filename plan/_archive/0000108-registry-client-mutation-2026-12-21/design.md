# Design - 0000108-registry-client-mutation

## Feature
- Problem: four registry clients and the known-vulnerability check let many mutants survive, so their tests miss real defects.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000106-strict-jsdoc-types-2026-12-21/` and code in `src/scanner/`)
- Feature ID: 0000108-registry-client-mutation
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-168: As a maintainer, the tests of each registry client fail when its logic breaks.
  - US-169: As a maintainer, the known-vulnerability check tests fail when its logic breaks.
- Acceptance criteria confirmed: 2 (AC-1 and AC-2 in `feature-brief.md`)
- Constraints: zero dependencies. No change in runtime behaviour.
- Integrations: none.

## Architecture Layer
- Latency target: not constrained.
- Availability target: not applicable.
- Scalability target: not constrained.
- Security: tests use stub fetchers, so no test reaches the network.
- Auth: none.
- Data classification: public registry data in fixtures.
- Observability: mutation scores in `docs/mutation-testing.md`.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components:
  - `src/scanner/test/`: one new mutation test file per module.
  - `src/scanner/lib/`: Stryker disable comments, each with a reason, for equivalent mutants only.
  - `docs/mutation-testing.md`: the new scores.
- Tests: new exact-value tests that kill survivors.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: unchanged.
- Version: 0.82.0 to 0.83.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A survivor changes behaviour | Add a test that fails on it |
| A survivor is equivalent | Add a Stryker disable comment with the reason |
| A fix would need a source change | Record it in a backlog entry, not this row |

## Component Paths
- src/scanner/
- docs/
- product.yml

## Scope
- In: `pypi-info.mjs`, `cran-info.mjs`, `rubygems-info.mjs`, `depsdev-versions.mjs`, and `checks/known-vulnerability.mjs`.
- Out: runtime behaviour changes.
- Deferred: none.

## Assumptions
- Each module can reach 90% with tests and reasoned disable comments. Impact if wrong: a backlog entry for the rest.

## Risks
- Disable comments hide real gaps. Likelihood medium, impact medium. Each comment states why the mutant is equivalent, and the review checks each one.
- Tests tie to private details. Likelihood medium, impact low. Test through exported functions only.

## Dependencies
- Upstream: rows 0000103 to 0000105.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-173 - Registry client scores | ravintio-implement | Tests |
| REQ-174 - Known-vulnerability score | ravintio-implement | Tests |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 21 Dec 2026 @ 05:50 AM UTC
