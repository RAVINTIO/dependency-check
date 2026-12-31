# Design - 0000121-obfuscated-install

## Feature
- Problem: A maintainer's scan misses an install script that decodes and runs a hidden shell or network payload. No rule scores the `obfuscated-install` corpus label.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000120-runtime-redirect-2026-12-31/` and code in `src/scanner/`)
- Feature ID: 0000121-obfuscated-install
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-180: As a maintainer, I see a block when an install script hides a shell or network payload, so that it never runs.
- Acceptance criteria confirmed: 4 (AC-1 to AC-4 in `feature-brief.md`)
- Constraints: no code runs. The decoder only folds literals.
- Integrations: none new.

## Architecture Layer
- Latency target: not constrained.
- Availability target: not applicable.
- Scalability target: one tarball read per version with an install script, cached for the run.
- Security: no package code runs. Decoded text stays as text.
- Auth: none.
- Data classification: public registry data and inert samples.
- Observability: the finding names the rule.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components:
  - `src/scanner/lib/capabilities.mjs`: `hidesPayload` folds run-call code
  - `src/scanner/lib/tarball.mjs`: `hiddenInstallFiles` in the summary
  - `src/scanner/lib/checks/registry-identity.mjs`: the block
  - `src/scanner/tools/benchmark.mjs` and the corpus: the rule and floor
  - `docs/capability-checks.md` and the scanner docs
- Tests: unit tests and the benchmark.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: unchanged.
- Version: 0.92.0 to 0.93.0

## Rules

| Condition | Outcome |
|-----------|---------|
| Run-call code decodes to text that loads `child_process` or a network module | Hidden payload |
| Decoded text holds another hidden payload, up to depth 3 | Hidden payload |
| The code does not fold, or folds to text with neither | No hit |
| A version has an install script and a listed hidden install file | Block, 100 points |
| The tarball read fails | Info finding |

## Component Paths
- src/scanner/
- docs/
- product.yml

## Scope
- In: `hidesPayload`, the summary field, the block, the benchmark rule and floor, tests, and docs.
- Out: exfiltration, Python, and Ruby content.
- Deferred: none.

## Assumptions
- The payload decodes from literals in the same file. Impact if wrong: a payload fetched at run time passes this rule.

## Risks
- A benign install script that decodes and evals a shell call blocks. Likelihood low, impact high. The decoded text must load `child_process` or a network module.
- A crafted file costs folder time. Likelihood low, impact low. The folder caps and depth 3 bound it.

## Dependencies
- Upstream: rows 0000118 to 0000120.
- Downstream: row 0000126 re-measures live packages.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-184 - Obfuscated install block | ravintio-implement | Rule, summary, check, and tests |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 31 Dec 2026 @ 07:18 AM UTC
