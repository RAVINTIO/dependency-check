# Design - 0000066-hex-registry-checks

## Feature
- Problem: Elixir packages skip the licence and maintenance checks.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000064-dart-registry-checks-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000066-hex-registry-checks
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-126: As a Elixir project owner, I see licence and maintenance findings for Hex packages.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the hex.pm package API.

## Architecture Layer
- Latency target: one hex.pm read per package name per scan.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: bodies cap at 5,000,000 bytes.
- Security: the client checks each name and version before any request, encodes the name, and sends no token.
- Auth: none for this host.
- Data classification: internal.
- Observability: a failed read gives a maintenance info finding.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds `hex-info.mjs`, a release-data client, to the `infos` map in `scan.mjs`.
- `LICENCE_ECOSYSTEMS` gains Hex.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.48.0 to 0.49.0

## Rules

| Condition | Outcome |
|-----------|---------|
| One entry in `meta.licenses` | The licence check judges it |
| Several entries | The check joins them with `AND` |
| No entry | The no-licence warn |
| A 404 | No finding from either check |
| A git package | No finding from either check |
| A failed read of either endpoint | No licence finding. A maintenance info finding |
| A `retirements` entry for the locked version | A maintenance warn at the deprecated weight, with the reason "version retired on Hex" |
| A GitHub URL in `meta.links` | The maintenance check reads its Scorecard |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: Elixir licence and maintenance checks for Hex packages.
- Out: git packages. Elixir reputation and registry identity checks.
- Deferred: none.

## Assumptions
- The package licence matches the locked version. Impact if wrong: a tier may differ.

## Risks
- A package from a private Hex repo shares a name with a hex.pm package. Likelihood low, impact low. The docs state that hex.pm answers for every Hex package.

## Dependencies
- Upstream: hex.pm.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-130 - Elixir checks | ravintio-implement | Client wiring |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 04:43 AM UTC
