# Design - 0000115-redirect-version-gate

## Feature
- Problem: the young redirect block stops 7 days after a version ships, so a one-version malicious package passes with a warning from day 7.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000113-redirect-sibling-check-2026-12-25/` and code in `src/scanner/`)
- Feature ID: 0000115-redirect-version-gate
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-175: As a developer, I get a block for a redirecting package under 30 days old with 1 maintainer, whatever the version age.
- Acceptance criteria confirmed: 2 (AC-1 and AC-2 in `feature-brief.md`)
- Constraints: the change ships only if the live study finds 0 benign matches.
- Integrations: npm registry.

## Architecture Layer
- Latency target: not constrained.
- Availability target: not applicable.
- Scalability target: the check reads more tarballs, one per young single-maintainer package with no install script.
- Security: tarball bytes stay in memory.
- Auth: none.
- Data classification: public registry data.
- Observability: the block reason names the gate.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components:
  - `src/scanner/lib/checks/registry-identity.mjs`: the redirect block drops the version age test.
  - `src/scanner/lib/capabilities.mjs`: `redirectsPage` stops counting a variable named `location`. A plain assignment needs a global receiver such as `window`.
  - `src/scanner/test/young-redirect.test.mjs`: tests for the new gate edges.
  - `src/scanner/test/fixtures/corpus/young-tarball-study.mjs`: a `--package-gate` mode and the production redirect rule.
  - `docs/provenance-checks.md`, `docs/checks.md`, and ADR-0099: the new gate.
- Tests: unit tests, plus the live study.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: unchanged.
- Version: 0.87.0 to 0.88.0

## Rules

| Condition | Outcome |
|-----------|---------|
| Entry redirects, 1 maintainer, no install script, package under 30 days | Block 80 |
| Package 30 days or older | No redirect block |
| Version 7 days or older, package under 30 days | Block 80 |
| Install script present | The install script block applies instead |
| `const location =` or `obj.location =` | Not navigation |

## Component Paths
- src/scanner/
- docs/
- product.yml

## Scope
- In: the gate, the navigation pattern, tests, the study mode, and docs.
- Out: the install script block keeps its gate.
- Deferred: none.

## Assumptions
- The search sample stands for young single-maintainer packages. Impact if wrong: the false-positive rate is off.

## Risks
- A benign young redirect package gets a block. Likelihood low, impact medium. The study gates the change.

## Dependencies
- Upstream: ADR-0099 and row 0000113.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-179 - Wider redirect gate | ravintio-implement | Check, tests, and study |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 25 Dec 2026 @ 09:21 AM UTC
