# Design - 0000068-bioconductor-packages

## Feature
- Problem: Bioconductor packages in `renv.lock` give no record, so their advisories go unseen.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000053-yarn-workspace-manifests-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000068-bioconductor-packages
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-107: As an R project owner, I see each Bioconductor package as a record with OSV results.
  - US-108: As an SBOM reader, I see Bioconductor packages with `pkg:bioconductor` URLs.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the OSV API.

## Architecture Layer
- Latency target: no extra call. Bioconductor records join the OSV batch.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: the commit URL takes only safe name and hex commit parts.
- Auth: unchanged.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` changes `renv-lock.mjs`, `ecosystems.mjs`, and `score.mjs`.
- A `bioconductor` adapter reads no lockfile name. The CRAN adapter tags each Bioconductor record with its id.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: the `ecosystem` field gains `bioconductor`. The data contract moves from 1.20.0 to 1.21.0, an additive change.
- Version: 0.35.0 to 0.36.0

## Rules

| Condition | Outcome |
|-----------|---------|
| `Source: Bioconductor` | A record with ecosystem `bioconductor` |
| `Source: Repository` and a `Repository` that starts with `BioC` | A record with ecosystem `bioconductor` |
| A safe `git_url` on `git.bioconductor.org` and a hex `git_last_commit` | The record's `resolved` holds the commit URL |
| A Bioconductor record | The integrity check gives the same info finding as CRAN |
| Any other source | Unchanged |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: Bioconductor records in `renv.lock`.
- Out: Bioconductor release checks, and local sources.
- Deferred: none.

## Assumptions
- `BioC` names every Bioconductor repository in renv. Impact if wrong: the record reads as CRAN.

## Risks
- OSV holds few Bioconductor advisories, so most records show no finding. Likelihood high, impact low. The docs say so.
- A CRAN package named like a Bioconductor one reads under the wrong feed. Likelihood low, impact low. The source field decides.

## Dependencies
- Upstream: OSV API.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-111 - Bioconductor records | ravintio-implement | Parser and adapter change |
| REQ-112 - Bioconductor identity | ravintio-implement | SBOM purl and integrity finding |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 03:33 AM UTC
