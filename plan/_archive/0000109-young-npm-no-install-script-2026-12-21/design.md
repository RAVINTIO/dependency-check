# Design - 0000109-young-npm-no-install-script

## Feature
- Problem: young npm malware that runs no install script, such as a page-redirect package, gets only a warn before its advisory exists.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000108-registry-client-mutation-2026-12-21/` and code in `src/scanner/`)
- Feature ID: 0000109-young-npm-no-install-script
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-170: As a maintainer, a young single-maintainer npm package whose entry file redirects the browser to an outside URL blocks my scan.
- Acceptance criteria confirmed: 2 (AC-1 and AC-2 in `feature-brief.md`)
- Constraints: zero dependencies. The rule reuses the ADR-0088 age and maintainer gate.
- Integrations: the npm tarball endpoint through the existing tarball client.

## Architecture Layer
- Latency target: one extra tarball read per young single-maintainer npm package with no install script.
- Availability target: a failed tarball read gives an info finding, not a block.
- Scalability target: not constrained.
- Security: the scanner reads the tarball as bytes in memory and runs none of its code.
- Auth: none.
- Data classification: public package code.
- Observability: the block reason names the rule.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components:
  - `src/scanner/lib/capabilities.mjs`: `redirectsPage(text)` finds page navigation with an outside http(s) URL.
  - `src/scanner/lib/tarball.mjs`: the summary adds `redirectFiles`, the code files that redirect.
  - `src/scanner/lib/checks/registry-identity.mjs`: a young redirect block, read through an optional tarball client.
  - `src/scanner/lib/scan/checks.mjs`: passes the tarball client in.
  - `src/scanner/test/fixtures/corpus/young-tarball-study.mjs`: the live study, outside `npm test`.
- Tests: unit tests for each part, with stub clients.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: unchanged.
- Version: 0.83.0 to 0.84.0

## Rules

| Condition | Outcome |
|-----------|---------|
| npm package under 30 days, version under 7 days, 1 maintainer, no install script, and the entry file redirects to an outside URL | Block, 80 points |
| The same gate, but the tarball read fails | Info finding, no block |
| An install script | The ADR-0088 block applies, with no tarball read |

## Component Paths
- src/scanner/
- docs/
- product.yml

## Scope
- In: the redirect block, the summary field, the study script.
- Out: other tarball signals, and other ecosystems.
- Deferred: none.

## Assumptions
- The entry is `main` from the manifest, or `index.js`. Impact if wrong: a redirect in another file passes.

## Risks
- A benign young package redirects to an outside site. Likelihood low, impact medium. The study found 0 in 396. The block lasts 7 days at most.
- An attacker moves the redirect out of the entry file. Likelihood medium, impact medium. The rule still raises the cost, and the advisory path stays.

## Dependencies
- Upstream: ADR-0088.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-175 - Young redirect block | ravintio-implement | Check rule |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 21 Dec 2026 @ 09:22 AM UTC
