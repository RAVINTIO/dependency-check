# Design - 0000074-cran-registry-checks

## Feature
- Problem: CRAN and Bioconductor records get no licence or maintenance finding, and R licence text reads as unknown.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000073-actions-registry-checks-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000074-cran-registry-checks
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-131: As an R project owner, I see licence and maintenance findings for each CRAN and Bioconductor package.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the r-hub CRAN and Bioconductor mirrors through `raw.githubusercontent.com`.

## Architecture Layer
- Latency target: one DESCRIPTION read per R package per scan.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: the client sends only a checked package name and version.
- Auth: none.
- Data classification: internal.
- Observability: a failed read gives an `info` maintenance finding.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds `cran-info.mjs`, a release-data client that reads a DESCRIPTION file and maps R licence text to SPDX.
- `CRAN` and `BIOCONDUCTOR` join `LICENCE_ECOSYSTEMS`. `releaseInfoClients` maps each to the client.
- A client may expose `mapLicence`. The licence check applies it to a lockfile licence before judging it.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.53.0 to 0.54.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A CRAN record | Read `cran/{name}` at tag `{version}` |
| A Bioconductor record | Read `bioc/{name}` at branch `devel` |
| `MIT + file LICENSE` | `MIT` |
| `GPL (>= 2)` | `GPL-2.0-or-later` |
| `GPL-2 | GPL-3` | `GPL-2.0-only OR GPL-3.0-only` |
| R licence text with no mapping | The text as written, judged as before |
| A GitHub link in `URL` or `BugReports` | The maintenance check reads its Scorecard |
| A 404 from the mirror | No finding |
| A failed read | An `info` maintenance finding, and no licence finding |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: Licence and maintenance findings for CRAN and Bioconductor records.
- Out: The CRAN archive state, which only CRAN hosts serve. Reputation checks for R packages.
- Deferred: none.

## Assumptions
- The r-hub mirror tags each CRAN version. Impact if wrong: a version without a tag gets no finding.

## Risks
- The Bioconductor `devel` licence differs from the pinned release. Likelihood low, impact low. The docs say Bioconductor data comes from `devel`.
- The r-hub mirror lags CRAN. Likelihood low, impact low. A missing tag gives no finding.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-135 - CRAN and Bioconductor checks | ravintio-implement | Release-data client |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 11:11 PM UTC
