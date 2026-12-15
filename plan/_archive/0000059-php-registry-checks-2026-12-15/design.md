# Design - 0000059-php-registry-checks

## Feature
- Problem: PHP packages skip the licence and maintenance checks.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000058-ruby-registry-checks-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000059-php-registry-checks
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-120: As a PHP project owner, I see licence and maintenance findings for PHP packages.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the Packagist metadata API.

## Architecture Layer
- Latency target: one Packagist read per package per scan.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: bodies cap at 5,000,000 bytes.
- Security: the client checks each package name before any request, encodes it, and sends no token.
- Auth: none for this host.
- Data classification: internal.
- Observability: a failed read gives a maintenance info finding.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/packagist-info.mjs`, and `releaseInfoClients` adds it for `composer`.
- The licence check judges a record's own `license` before it asks a release-data client.
- `LICENCE_ECOSYSTEMS` gains Composer.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.43.0 to 0.44.0

## Rules

| Condition | Outcome |
|-----------|---------|
| The lockfile record holds a licence | The licence check judges it, with no request |
| The lockfile record holds none | The licence check asks Packagist, which gives no licence, so the no-licence warn applies. Composer copies the package licence into the lockfile |
| `abandoned` is `true` or a package name | A maintenance warn at the deprecated weight, with the reason "package abandoned on Packagist" |
| A 404 | No maintenance finding |
| A failed read | A maintenance info finding |
| A GitHub `source.url` | The maintenance check reads its Scorecard, as for the other release-data clients |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: PHP licence and maintenance checks.
- Out: Rust reputation and registry identity checks.
- Deferred: none.

## Assumptions
- The first version entry of a Packagist file holds the current `abandoned` flag. Impact if wrong: a stale flag.

## Risks
- A scan of a large PHP project spends one Packagist read per package. Likelihood medium, impact low. The cache keeps one read per version per scan.

## Dependencies
- Upstream: Packagist, deps.dev Scorecard.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-124 - PHP checks | ravintio-implement | Client and check wiring |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 04:18 AM UTC
