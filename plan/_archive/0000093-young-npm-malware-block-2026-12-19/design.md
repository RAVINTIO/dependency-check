# Design - 0000093-young-npm-malware-block

## Feature
- Problem: young npm malware with no advisory gets only a `warn`, so it installs.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000092-pypi-registry-identity-2026-12-19/` and code in `src/scanner/`)
- Feature ID: 0000093-young-npm-malware-block
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-150: As a JavaScript project owner, I see a block on young npm malware with an install script.
- Acceptance criteria confirmed: 4 (AC-1 to AC-4 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the npm packument that the check already reads.

## Architecture Layer
- Latency target: no new request.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: the rule reads only the packument and the install-script digest. It runs no package code.
- Auth: none.
- Data classification: public package metadata.
- Observability: the block names each condition in its reason.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `checks/registry-identity.mjs` adds the rule to `identityFindings`. It reads `packument.maintainers`, `packument.time`, and `versions[v].installScripts`.
- `test/fixtures/corpus/young-study.mjs` runs the false-positive study live. It is not part of `npm test`.
- Data ownership: `scanner` owns the scan report files.
- Deployment: unchanged.
- API versioning: no schema change.
- Version: 0.70.0 to 0.71.0

## Rules

| Condition | Outcome |
|-----------|---------|
| Package under 30 days, version under 7 days, 1 maintainer, install script | Block at 80, beside the two age warns |
| Any condition fails, or the maintainer count is unknown | No block from this rule |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml
- plan/backlog/

## Scope
- In: one npm block rule, and a study script.
- Out: young malware with no install script, and other ecosystems.
- Deferred: none.

## Assumptions
- npm lists the maintainers of a package in its packument. Impact if wrong: the rule never fires.

## Risks
- A new benign package with 1 maintainer runs a build step in `install`, such as a native addon. Likelihood medium, impact medium. The study matched 17 of 412 young single-maintainer packages, 5 of them ordinary tools. The block ends once the version is 7 days old.
- Malware with no install script still gets only a `warn`. Likelihood high, impact high. A backlog entry records it.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-154 - Young npm malware block | ravintio-implement | One pure rule with unit tests, and a study script |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 19 Dec 2026 @ 12:02 PM UTC
