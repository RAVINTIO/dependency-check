# Design - 0000056-go-registry-checks

## Feature
- Problem: Go modules skip the licence and maintenance checks.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000055-pypi-registry-checks-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000056-go-registry-checks
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-117: As a Go project owner, I see licence and maintenance findings for Go modules.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the deps.dev version API.

## Architecture Layer
- Latency target: one deps.dev read per module version per scan.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: bodies cap at 2,000,000 bytes.
- Security: the client checks each module path and version before any request, encodes both, and sends no token.
- Auth: none for this host.
- Data classification: internal.
- Observability: a failed read gives a maintenance info finding.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/depsdev-versions.mjs`. The licence and maintenance checks take a map of release-data clients by ecosystem in place of the `pypi` option.
- `LICENCE_ECOSYSTEMS` gains Go.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.40.0 to 0.41.0

## Rules

| Condition | Outcome |
|-----------|---------|
| deps.dev lists one licence | The licence check judges it |
| deps.dev lists several licences | The check joins them with `AND` |
| deps.dev lists `non-standard` | The check judges it, so it warns as outside the lists |
| deps.dev lists none | The no-licence warn |
| A 404 | No finding from either check |
| A failed read | No licence finding. A maintenance info finding |
| `isDeprecated: true` | A maintenance warn at the deprecated weight, with the reason "version deprecated on its registry" |
| A GitHub `SOURCE_REPO` link | The maintenance check reads its Scorecard, as for C++ and PyPI |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: Go licence and maintenance checks.
- Out: Go reputation and registry identity checks.
- Deferred: none.

## Assumptions
- deps.dev lists every licence that applies to a version. Impact if wrong: a tier may differ.

## Risks
- A scan of a large Go project spends one deps.dev read per module. Likelihood medium, impact low. The cache keeps one read per version per scan.

## Dependencies
- Upstream: deps.dev.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-121 - Go checks | ravintio-implement | Client and check wiring |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 04:04 AM UTC
