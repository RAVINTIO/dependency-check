# Design - 0000010-reputation

## Feature
- Problem: An attacker can fake popularity with bot downloads. The scanner never weighs downloads or dependents against package age.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000009-capability-diff-2026-12-13/` and code in `src/scanner/`)
- Feature ID: 0000010-reputation
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-046: As a repo owner, I get the weekly and monthly downloads and the dependents count of each young package.
  - US-047: As a repo owner, I see points when a young package's downloads spike or nothing depends on a popular one.
  - US-048: As a repo owner, I can turn the lookups off with `--no-reputation`.
- Acceptance criteria confirmed: 7 (AC-1 to AC-7 in `feature-brief.md`)
- Constraints: zero runtime dependencies. Private-host names stay off the public registry. Reasons carry constants and numbers only.
- Integrations: the npm registry search endpoint, and the packument through the existing client.

## Architecture Layer
- Latency target: 1 search call at most per young package name, at most 4 at once.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: only packages created in the last 365 days get a call. A search answer is 1 MB at most.
- Security: no token goes to the registry. No text from a search answer reaches a reason.
- Data privacy: the check sends only public package names, as the registry identity check does.
- Observability: each failure appears as an info finding on its version.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds these modules, wired in `lib/scan.mjs` and the CLI:
  - `lib/npmsearch.mjs`, the search client with a run cache
  - `lib/checks/reputation.mjs`, the rules
- The client sends `GET /-/v1/search?text={name}&size=5` and keeps only the result whose name matches exactly.
- It keeps 3 numbers per name: weekly downloads, monthly downloads, and dependents. Each must be a whole number of 0 or more.
- A 429, a 5xx answer, or a network failure stops later calls in the run, as in the deps.dev client.
- The check reads the package creation date from the packument `time.created`.
- The check covers the entries that the registry identity check covers, so private-host entries send no call.
- Data ownership: `scanner` owns the scan report files. Findings gain the check id `reputation`, and the report shape stays the same.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`, because no field changes.
- Version: 0.10.0 to 0.11.0

## Rules

| Condition | Decision | Points |
|-----------|----------|--------|
| The package is 30 to 365 days old, has 1,000 or more monthly downloads, and its weekly count exceeds half the monthly count | warn | 10 |
| The package is under 365 days old, has 10,000 or more weekly downloads, 0 dependents, and no `bin`, `os`, or `cpu` field | warn | 10 |
| The package is over 365 days old, has no valid creation date, or search does not return its exact name | no finding | - |
| The search call fails | info | 0 |

- A normal package holds about 23 to 25 percent of its monthly downloads in its last week.
- A package under 30 days old has a short month, so its weekly share runs high. The spike rule skips it. The registry identity check already warns on it.

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: the search client, the rules, and the flag.
- Out: daily download series, packages over 365 days old, and GitHub stars.
- Deferred: none.

## Assumptions
- The search endpoint keeps its `downloads` and `dependents` fields. Impact if wrong: the check finds nothing.

## Risks
- A real young package spikes after a launch. Likelihood medium, impact low. One sign gives 10 points and stays under the threshold.
- Search calls hit a rate limit. Likelihood low, impact low. The 365-day window keeps calls few, and a 429 stops later calls.
- A hostile search answer injects text. Likelihood low, impact medium. The client keeps 3 numbers only.

## Dependencies
- Upstream: npm registry, GitHub REST API, OSV, EPSS, KEV, deps.dev, npm-high-impact on GitHub.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-051 - npm-search-client | ravintio-implement | One HTTP client with a cache |
| REQ-052 - reputation-rules | ravintio-implement | Rules over the search numbers and package age |
| REQ-053 - reputation-wiring | ravintio-implement | Scan wiring, the flag, and docs |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 03:18 AM UTC
