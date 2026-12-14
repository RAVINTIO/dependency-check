# Design - 0000049-r

## Feature
- Problem: the scan finds no R lockfile, so an R repo gets no report.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000048-scala-2026-12-14/` and code in `src/scanner/`)
- Feature ID: 0000049-r
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-096: As a repo owner, I see each `renv.lock` package scanned with its licence.
  - US-097: As a repo owner, I see CRAN advisories and `pkg:cran` SBOM entries for R packages.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the GitHub contents endpoint and the OSV API.

## Architecture Layer
- Latency target: no extra contents call. `renv.lock` needs no companion.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the 50,000,000-character lockfile cap applies.
- Security: the reader uses `JSON.parse`, keeps records in a `Map`, and quotes no input text in errors.
- Auth: unchanged.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/renv-lock.mjs`. It changes `ecosystems.mjs` and `score.mjs`.
- The adapter has id `cran`, OSV ecosystem `CRAN`, and purl type `cran`.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: the `ecosystem` field gains `cran`. The data contract moves to 1.18.0.
- Version: 0.30.0 to 0.31.0

## Rules

| Condition | Outcome |
|-----------|---------|
| `Source` reads `Repository` | One record named by `Package`, with its `Version` |
| `Source` reads `GitHub`, `GitLab`, or `Bitbucket` with `RemoteSha` | One record, with resolved `git+https://{host}/{user}/{repo}#{sha}` |
| `Source` reads `Bioconductor`, `Local`, a path, or anything else | No record |
| A `License` field | The record's licence |
| Any record | Runtime, not direct, at depth 2, with no integrity. The lockfile entry notes that no direct flag exists |
| `integrity-missing` on a CRAN record with no resolved URL | A 0-point `info` finding: renv records a DESCRIPTION hash, not an archive hash |
| Text that is not JSON, no `Packages` map, or a package with no `Version` | `LockfileError` with no input text |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: `renv.lock` repository and GitHub packages. OSV, hash, licence, and SBOM results for R packages.
- Out: direct flags, and local packages.
- Deferred: Bioconductor packages. Backlog entry.

## Assumptions
- The renv `Hash` covers DESCRIPTION, not the archive. Impact if wrong: none, as the scanner reports it as no archive hash.

## Risks
- An R package repo with no committed `renv.lock` gets no report. Likelihood high, impact medium. The docs say so.
- A Bioconductor package gets no record, so its advisories go unseen. Likelihood medium, impact medium. A backlog entry covers it.

## Dependencies
- Upstream: GitHub REST API and the OSV API.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-100 - renv lockfiles | ravintio-implement | JSON parser with source rules |
| REQ-101 - R checks | ravintio-implement | OSV ecosystem, hash finding, and purl wiring |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 14 Dec 2026 @ 06:22 AM UTC
