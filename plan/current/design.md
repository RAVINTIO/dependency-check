# Design - 0000120-runtime-redirect

## Feature
- Problem: The redirect rule reads raw text, so a joined or base64 URL passes unseen. The benchmark recall for redirect is 0.5.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000119-js-analyser-core-2026-12-31/` and code in `src/scanner/`)
- Feature ID: 0000120-runtime-redirect
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-179: As a maintainer, I see a redirect warning when a package builds or decodes its outside URL before it navigates.
- Acceptance criteria confirmed: 2 (AC-1 and AC-2 in `feature-brief.md`)
- Constraints: no code runs. The folder only runs on a file that already holds a navigation call.
- Integrations: none.

## Architecture Layer
- Latency target: not constrained.
- Availability target: not applicable.
- Scalability target: not constrained.
- Security: no package code runs. Samples and tarball bytes stay as text.
- Auth: none.
- Data classification: public registry data and inert samples.
- Observability: findings name the rule.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components:
  - `src/scanner/lib/capabilities.mjs`: `redirectsPage` folds each navigation target
  - `src/scanner/test/capabilities.test.mjs`: unit tests
  - `src/scanner/test/fixtures/malware-corpus/corpus.json`: redirect recall floor 1
  - `docs/capability-checks.md`: the folded target
- Tests: unit tests and the benchmark.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: unchanged.
- Version: 0.91.0 to 0.92.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A navigation target folds to an outside http(s) URL | Redirect |
| The target folds to a relative path or a `www.w3.org` URL | No redirect |
| The target does not fold | No redirect |
| The file holds no navigation call | The folder does not run |

## Component Paths
- src/scanner/
- docs/
- product.yml

## Scope
- In: folded targets in `redirectsPage`, the floor, tests, and docs.
- Out: other rules.
- Deferred: none.

## Assumptions
- The redirect URL comes from literals in the same file. Impact if wrong: a URL from the network or another file still passes.

## Risks
- A folded target in a benign file adds a false warning. Likelihood low, impact medium. The rule keeps the outside-URL test and the young sole-maintainer gate.

## Dependencies
- Upstream: rows 0000118 and 0000119.
- Downstream: row 0000126 re-measures live packages.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-183 - Run-time redirect | ravintio-implement | Rule change and tests |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 31 Dec 2026 @ 07:03 AM UTC
