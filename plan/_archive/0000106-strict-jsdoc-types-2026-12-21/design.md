# Design - 0000106-strict-jsdoc-types

## Feature
- Problem: the code carries JSDoc types, but no tool checks them, so a type error reaches only the tests.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000105-mutation-reports-config-2026-12-21/` and code in `src/scanner/`)
- Feature ID: 0000106-strict-jsdoc-types
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-166: As a maintainer, CI fails when a source file breaks its JSDoc types under strict checks.
  - US-167: As a maintainer, I run the same check locally with one command.
- Acceptance criteria confirmed: 2 (AC-1 and AC-2 in `feature-brief.md`)
- Constraints: zero dependencies in `package.json` (ADR-0002). The human approved `tsc` through `npx` in CI only.
- Integrations: TypeScript 7.1.2 and `@types/node` 22.20.8, pinned in CI.

## Architecture Layer
- Latency target: the CI type check finishes in under 2 minutes.
- Availability target: not applicable to a developer tool.
- Scalability target: not constrained.
- Security: CI installs exact versions with `--no-save` and `--ignore-scripts`, so no lifecycle script runs.
- Auth: none.
- Data classification: source code only.
- Observability: `tsc` output in the CI log.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components:
  - `jsconfig.json`: strict `checkJs`, `noEmit`, NodeNext modules, sources under `src/` without tests.
  - `.github/workflows/test.yml`: a `typecheck` job with pinned versions.
  - `src/scanner/`: type fixes with no change in behaviour.
- Tests: the full suite stays green. A pack test checks the CI pins and the config flags.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: unchanged.
- Version: 0.81.0 to 0.82.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A source file fails strict `tsc` | The CI `typecheck` job fails |
| A fix would change behaviour | Use a JSDoc cast or a guard that keeps the old result |

## Component Paths
- src/scanner/
- docs/
- .github/workflows/
- jsconfig.json
- README.md
- product.yml

## Scope
- In: strict checks on every source file under `src/`, outside tests.
- Out: test files, and a `package.json` dependency.
- Deferred: strict checks on test files.

## Assumptions
- Type fixes keep behaviour. Impact if wrong: a regression. The full suite and mutation scores guard it.

## Risks
- A type fix changes behaviour. Likelihood medium, impact medium. Prefer casts and guards that return the old value. Run the suite after each batch.
- A supply-chain attack through the `npx` install. Likelihood low, impact medium. Pin exact versions and skip lifecycle scripts.

## Dependencies
- Upstream: row 0000105.
- Downstream: none.
- Approved dependencies: TypeScript and `@types/node` in CI only, not in `package.json`.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-171 - Strict type config and CI | ravintio-implement | Config and workflow |
| REQ-172 - Clean strict check | ravintio-implement | Type fixes |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 21 Dec 2026 @ 05:39 AM UTC
