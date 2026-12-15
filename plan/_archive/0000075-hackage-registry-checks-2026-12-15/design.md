# Design - 0000075-hackage-registry-checks

## Feature
- Problem: Hackage records get no licence or maintenance finding.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000074-cran-registry-checks-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000075-hackage-registry-checks
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-132: As a Haskell project owner, I see licence and maintenance findings for each Hackage package.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the Hackage package API.

## Architecture Layer
- Latency target: at most two Hackage reads per package per scan.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: the client sends only a checked package name and version.
- Auth: none.
- Data classification: internal.
- Observability: a failed read gives an `info` maintenance finding.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds `hackage-info.mjs`, a release-data client that reads a cabal file and the preferred versions.
- It maps Cabal licence names, such as `BSD3`, to SPDX ids and exposes them as `mapLicence`.
- `HACKAGE` joins `LICENCE_ECOSYSTEMS`, and `releaseInfoClients` maps `hackage` to the client.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.54.0 to 0.55.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A Hackage record | Read the cabal file of its version |
| `license: BSD3` | `BSD-3-Clause` |
| `license: GPL-3` | `GPL-3.0-only` |
| An SPDX expression | The expression as written |
| A version in `deprecated-version` | The maintenance check warns |
| A GitHub `homepage` or `bug-reports` link | The maintenance check reads its Scorecard |
| A 404 | No finding |
| A failed read | An `info` maintenance finding, and no licence finding |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: Licence and maintenance findings for Hackage records.
- Out: Reputation checks for Haskell packages. Whole-package deprecation, which Hackage serves only in a list of every package.
- Deferred: none.

## Assumptions
- Hackage keeps the `preferred` JSON form. Impact if wrong: deprecated versions give no warn.

## Risks
- Hackage changes the `preferred` JSON form. Likelihood low, impact low. A failed parse gives no deprecation warn.
- A large Stack project adds two reads per package. Likelihood low, impact low. The client caches each read per scan.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-136 - Hackage checks | ravintio-implement | Release-data client |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 11:17 PM UTC
