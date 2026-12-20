# Design - 0000097-mutation-testing

## Feature
- Problem: the suite has 99% line coverage, but nothing shows whether its tests fail when the code breaks.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000093-young-npm-malware-block-2026-12-19/` and code in `src/scanner/`)
- Feature ID: 0000097-mutation-testing
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-153: As a maintainer, I see which code changes no test catches.
  - US-154: As a scanner user, I rely on checks whose tests fail when the check breaks.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero dependencies.
- Integrations: `node --test` as a child process.

## Architecture Layer
- Latency target: not constrained. A run takes minutes per module.
- Availability target: not applicable to a developer tool. Recorded in scope.
- Scalability target: mutants run in parallel up to the CPU count.
- Security: `execFile` with no shell. The temp copy sits under `os.tmpdir()` and the runner removes it.
- Auth: none.
- Data classification: source code only.
- Observability: the runner report.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `src/scanner/tools/mutate.mjs` holds the tokeniser, the operators, and the run loop. `package.json` gains a `mutate` script.
- Tests: `mutate.test.mjs` for the runner. New tests for the four checks.
- Data ownership: `scanner` owns the scan report files.
- Deployment: unchanged.
- API versioning: no schema change.
- Version: 0.73.0 to 0.74.0

## Rules

| Condition | Outcome |
|-----------|---------|
| Tests exit non-zero | Killed |
| Tests exit 0 | Survived |
| Tests pass the time limit | Timed out, counts as killed |
| Mutant fails to load | Invalid, left out of the score |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: the runner and the four check modules.
- Out: a CI gate, and other modules.
- Deferred: none.

## Assumptions
- A token-level mutator gives enough signal. Impact if wrong: more invalid mutants.

## Risks
- A test reads a fixture by a path relative to the repo. Likelihood medium, impact low. The temp copy keeps the full tree layout.
- Equivalent mutants hold the score below 90%. Likelihood medium, impact low. The report records each one with a reason.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-158 - Mutation runner | ravintio-implement | Tool and its tests |
| REQ-159 - Kill survivors | ravintio-implement | New tests per check |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 07:17 PM UTC
