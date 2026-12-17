# Design - 0000083-cran-direct

## Feature
- Problem: CRAN packages read only the r-hub mirror, which can lag CRAN and can't show that CRAN archived a package.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000082-weekly-download-sources-2026-12-17/` and code in `src/scanner/`)
- Feature ID: 0000083-cran-direct
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-141: As an R project owner, I see licence data from CRAN itself, and a warn on a package that CRAN archived.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: CRAN DESCRIPTION files on cran.r-project.org, and the r-hub mirror.

## Architecture Layer
- Latency target: one CRAN read per package name, plus one mirror read when CRAN can't serve the version.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: the client sends only names and versions that pass the existing patterns.
- Auth: none.
- Data classification: internal.
- Observability: a failed CRAN read falls back to the mirror. A failed mirror read gives the existing `info` finding.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `cran-info.mjs` gains a CRAN base URL. The CRAN client reads CRAN first, then the mirror. The Bioconductor client stays as it is.
- The CRAN client's `yankedReason` becomes `package archived on CRAN`.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change.
- Version: 0.62.0 to 0.63.0

## Rules

| Condition | Outcome |
|-----------|---------|
| CRAN serves the pinned version | Take licence and home from CRAN, with no mirror read |
| CRAN serves another version | Read the mirror tag for the pinned version |
| CRAN read fails | Read the mirror tag |
| CRAN answers 404 and the mirror serves the version | Take the mirror data, and warn `package archived on CRAN` |
| CRAN answers 404 and the mirror has no record | Not found, as before |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: CRAN DESCRIPTION reads, mirror fallback, and the archived warn.
- Out: CRAN archive tarballs, and Bioconductor.
- Deferred: none.

## Assumptions
- CRAN answers 404 only for an archived or unknown package. Impact if wrong: a live package warns as archived.

## Risks
- A CRAN outage answers 404. Likelihood low, impact medium. The warn needs the mirror to serve the package too, and it carries the deprecated points only.
- CRAN rate-limits reads. Likelihood low, impact low. A failed read falls back to the mirror.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-145 - CRAN direct | ravintio-implement | Release-data client change |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 17 Dec 2026 @ 01:51 AM UTC
