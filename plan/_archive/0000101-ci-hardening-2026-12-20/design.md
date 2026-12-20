# Design - 0000101-ci-hardening

## Feature
- Problem: one workflow step puts a `${{ }}` expression into a shell script, and no Dependabot file exists.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000093-young-npm-malware-block-2026-12-19/` and code in `src/scanner/`)
- Feature ID: 0000101-ci-hardening
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-158: As a maintainer, I trust that no workflow input reaches a shell as code, and that pinned actions stay current.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero dependencies, SHA-pinned actions.
- Integrations: Dependabot.

## Architecture Layer
- Latency target: unchanged.
- Availability target: not applicable. Recorded in scope.
- Scalability target: unchanged.
- Security: no workflow input reaches a shell as code.
- Auth: unchanged.
- Data classification: unchanged.
- Observability: Dependabot pull requests.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `.github/workflows/ravintio.yml`, `.github/dependabot.yml`.
- Tests: `src/scanner/test/workflow-safety.test.mjs`.
- Data ownership: `scanner` owns the scan report files.
- Deployment: unchanged.
- API versioning: no schema change.
- Version: 0.77.0 to 0.78.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A `run:` script holds `${{ }}` | The workflow test fails |
| The Dependabot file is missing | The workflow test fails |

## Component Paths
- src/scanner/
- .github/
- docs/
- package.json
- product.yml

## Scope
- In: env inputs, Dependabot, and a workflow test.
- Out: a Node pin in `pack-tests` (ADR-0024), CODEOWNERS, a `files` allowlist, and npm updates.
- Deferred: none.

## Assumptions
- Dependabot runs on this repository. Impact if wrong: no proposals arrive.

## Risks
- The env move breaks the parity check. Likelihood low, impact medium. CI runs the step on the PR.
- The test misreads YAML block scripts. Likelihood medium, impact low. The test reads each `run:` block by indent.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-163 - CI hardening | ravintio-implement | Workflow edit, Dependabot file, and test |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 08:13 PM UTC
