# Design - 0000077-packagist-nuget-reputation

## Feature
- Problem: PHP and .NET packages get no registry identity or reputation finding.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000076-crates-gems-reputation-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000077-packagist-nuget-reputation
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-134: As a PHP or .NET project owner, I see a block on a forged entry and a warn on a suspicious young Packagist package.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the Packagist metadata and stats APIs, and the NuGet registration and catalog.

## Architecture Layer
- Latency target: one or two identity reads per package. Two more Packagist reads per young package.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: each client sends only a checked package name and version.
- Auth: none.
- Data classification: internal.
- Observability: a failed read gives an `info` maintenance finding.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `registry-data.mjs` gains a Packagist client and a NuGet client.
- The Composer parser keeps the `notification-url` host as an internal `registry` field, so the Packagist client covers only Packagist entries. The report never shows the field.
- A hash client may return a dist URL. The identity check blocks when the lockfile URL differs.
- `COMPOSER` and `NUGET` join `IDENTITY_ECOSYSTEMS`. `COMPOSER` joins `REPUTATION_ECOSYSTEMS`.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.56.0 to 0.57.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A Packagist record | Compare its dist URL with the `p2` dist URL of its version |
| A NuGet record with a `contentHash` | Compare it with the catalog `packageHash` |
| A differing hash | Block at 100 points |
| A differing dist URL | Block at 80 points |
| A Composer entry from another repo | An `info` finding and no request |
| A Packagist package created in the last 365 days | Read its daily downloads and dependents, then apply the npm reputation rules |
| A failed read | An `info` finding |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: Registry identity checks for Packagist and NuGet records. Reputation checks for Packagist records.
- Out: NuGet reputation, as NuGet serves no download time series. Composer packages from private repos.
- Deferred: none.

## Assumptions
- Packagist keeps the minified `p2` format, where a version repeats only changed keys. Impact if wrong: a Packagist entry gets an `info` finding.

## Risks
- Packagist changes the minified `p2` format. Likelihood low, impact medium. A version that does not parse gives an `info` finding.
- A private NuGet package name reaches nuget.org. Likelihood medium, impact low. The deps.dev licence client already sends the same names. The docs name it.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-138 - PHP and .NET reputation | ravintio-implement | Registry clients and check wiring |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 11:28 PM UTC
