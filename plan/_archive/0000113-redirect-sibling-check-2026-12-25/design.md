# Design - 0000113-redirect-sibling-check

## Feature
- Problem: the young redirect rule has one known live case. The other packages from that account have no measurement.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000112-shared-baseline-red-marker-2026-12-25/` and code in `src/scanner/`)
- Feature ID: 0000113-redirect-sibling-check
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-174: As a maintainer, I can rerun a study of every package from one npm account against the young redirect rule.
- Acceptance criteria confirmed: 2 (AC-1 and AC-2 in `feature-brief.md`)
- Constraints: the study runs no package code and reads tarballs in memory.
- Integrations: npm registry search and packuments.

## Architecture Layer
- Latency target: not constrained.
- Availability target: not applicable.
- Scalability target: not constrained.
- Security: tarball bytes stay in memory. The study verifies each sha512 digest.
- Auth: none.
- Data classification: public registry data.
- Observability: one JSON record per package.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components:
  - `src/scanner/test/fixtures/corpus/redirect-sibling-study.mjs`: live study script with an exported pure `classify` function.
  - `src/scanner/test/redirect-sibling-study.test.mjs`: offline tests for `classify`.
  - `docs/provenance-checks.md`: the measured result.
- Tests: offline unit tests. The live run stays out of CI.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: unchanged.
- Version: 0.86.0 to 0.87.0

## Rules

| Condition | Outcome |
|-----------|---------|
| Entry file redirects, 1 maintainer, no install script | `match` |
| Plus package under 30 days and version under 7 days today | `blocks-now` |
| No redirect in the entry file | `miss` |
| Tarball read fails | `error` |

## Component Paths
- src/scanner/
- docs/
- product.yml

## Scope
- In: the study script, its tests, and the recorded result.
- Out: changes to the rule.
- Deferred: none.

## Assumptions
- The npm search lists every package of the account. Impact if wrong: the study undercounts siblings.

## Risks
- A sibling holds hostile bytes. Likelihood high, impact low. The study never writes or runs them.

## Dependencies
- Upstream: ADR-0099.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-178 - Redirect sibling study | ravintio-implement | Study script and tests |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 25 Dec 2026 @ 02:20 AM UTC
