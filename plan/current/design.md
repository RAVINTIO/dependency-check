# Design - 0000007-maintenance-health

## Feature
- Problem: The scanner cannot tell whether anyone still looks after a dependency. A deprecated or abandoned package gets no fixes.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000033-source-diff-2026-12-12/` and code in `src/scanner/`)
- Feature ID: 0000007-maintenance-health
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-038: As a repo owner, I get each source repo's Scorecard read once per scan, so that the scanner can weigh it.
  - US-039: As a repo owner, I get the deprecation and maintainer count from the packument the scan already reads.
  - US-040: As a repo owner, I see a warn for a deprecated version or an archived repo, and small weights for weaker signals.
- Acceptance criteria confirmed: 7 (AC-1 to AC-7 in `feature-brief.md`)
- Constraints: zero runtime dependencies. Reasons carry constants and numbers only.
- Integrations: the deps.dev projects endpoint, and the npm packument that the registry client already reads.

## Architecture Layer
- Latency target: one deps.dev call per GitHub repo per run, at most 8 at once.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: a deps.dev body over 2 MB fails that repo only.
- Security: no token goes to deps.dev. Deprecation text never reaches a reason.
- Data privacy: deps.dev receives public repo names from registry metadata, never a scanned repo's name.
- Observability: each failure appears as an info finding on its version.
- Cost boundary: not constrained. deps.dev is free.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds these modules, wired in `lib/scan.mjs`:
  - `lib/depsdev.mjs`, the deps.dev project client
  - `lib/checks/maintenance-health.mjs`, the rules
- The registry slim cache keeps each version's `deprecated` mark and the packument's maintainer count.
- Data ownership: `scanner` owns the scan report files. Findings gain the check id `maintenance-health`, and the report shape stays the same.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`, because no field changes.
- Version: 0.7.0 to 0.8.0

## Rules

| Condition | Decision | Points |
|-----------|----------|--------|
| The version carries an npm deprecation string | warn | 30 |
| The Scorecard `Maintained` reason reads `project is archived` | warn | 30 |
| `Maintained` scores 0 without the archived reason, and the newest release is over 730 days old | warn | 10 |
| The packument lists exactly 1 maintainer | warn | 5 |
| The Scorecard overall score is below 3 | warn | 5 |
| No GitHub repo, a deps.dev 404, no Scorecard, or a Scorecard over 365 days old | no Scorecard finding | - |
| A deps.dev 429, 5xx, network failure, or timeout | info, and later calls stop | 0 |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: the deps.dev client, the slim cache fields, and the maintenance rules.
- Out: issue and pull request response times, hosts other than GitHub, and other Scorecard checks.
- Deferred: none.

## Assumptions
- A Scorecard can lag by months. Impact if wrong: none, as an idle repo counts only with no release in 2 years.

## Risks
- Single maintainers and low Scorecards are common. Likelihood high, impact low. Each adds 5 points and never warns alone.
- deps.dev is down or rate-limits the scan. Likelihood low, impact low. Each covered version gets an info finding.
- A publisher writes hostile deprecation text. Likelihood low, impact medium. Reasons never quote it.

## Dependencies
- Upstream: npm registry, deps.dev, GitHub REST API, OSV, EPSS, KEV, npm-high-impact on GitHub.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-041 - depsdev-client | ravintio-implement | HTTP client tested through an injected `fetch` |
| REQ-042 - registry-status | ravintio-implement | Additive slim cache fields |
| REQ-043 - maintenance-rules | ravintio-implement | Pure rules over registry and Scorecard data |
| REQ-044 - maintenance-wiring | ravintio-implement | Scan wiring and docs |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 02:33 AM UTC
