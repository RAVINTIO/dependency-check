# Design - 0000112-shared-baseline-red-marker

## Feature
- Problem: `build-log-check` refuses parallel subagent units whose RED markers come from one baseline run.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000107-action-bumps-codeowners-2026-12-21/` and code in `src/scanner/`)
- Feature ID: 0000112-shared-baseline-red-marker
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-173: As the agent, I log one RED marker for parallel subagent units that share a baseline run, and the check accepts it.
- Acceptance criteria confirmed: 2 (AC-1 and AC-2 in `feature-brief.md`)
- Constraints: bulk-stamped inline units still fail.
- Integrations: none.

## Architecture Layer
- Latency target: not constrained.
- Availability target: not applicable.
- Scalability target: not constrained.
- Security: none.
- Auth: none.
- Data classification: none.
- Observability: check findings name each refused unit.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components:
  - `ravintio-north-star/scripts/build-log-mark.mjs`: `RED U1,U2 --shared` writes `RED: U1, U2 (shared baseline, {time})`.
  - `ravintio-north-star/scripts/build-log-check.mjs`: reads the shared line as one RED per unit, and checks each unit's tier and batch.
  - `ravintio-north-star/tests/shared-baseline.test.mjs`: pack tests.
  - `ravintio-north-star/standards/workflow-governance-standards.md`: the marker form.
- Tests: pack tests for the marker script and the check.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: unchanged.
- Version: 0.85.0 to 0.86.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A shared RED line names 2 or more units, each with a `subagent` Done line, all in one plan batch | Accepted |
| A shared unit has an `inline` or `docs` Done line | Finding |
| The shared units sit in different plan batches | Finding |
| 3 or more separate RED lines share one time | Finding, as before |

## Component Paths
- ravintio-north-star/
- docs/
- product.yml

## Scope
- In: the marker form, the script flag, the check, tests, and the standard.
- Out: changes to GREEN markers.
- Deferred: none.

## Assumptions
- The execution plan sits beside the build log. Impact if wrong: the batch rule cannot run, so the check flags the shared line.

## Risks
- The marker hides bulk stamping. Likelihood low, impact medium. Only subagent units in one batch may share it.

## Dependencies
- Upstream: row 0000108 and backlog 0000111.
- Downstream: row 0000113.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-177 - Shared baseline RED marker | ravintio-implement | Pack scripts and tests |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 25 Dec 2026 @ 02:14 AM UTC
