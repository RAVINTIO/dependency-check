# Design - 0000084-sarif-output

## Feature
- Problem: no CI tool can read the scan's findings as alerts.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000083-cran-direct-2026-12-17/` and code in `src/scanner/`)
- Feature ID: 0000084-sarif-output
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-142: As a repo owner, I upload the scan's SARIF file to GitHub code scanning and see each warn and block finding as an alert.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: none. The owner's CI uploads the file.

## Architecture Layer
- Latency target: one file write per scanned repo.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: the file holds only data the JSON report already holds. Each file gets mode 0600, as the SBOM does.
- Auth: none.
- Data classification: internal.
- Observability: the run prints each SARIF path.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: a new `sarif.mjs` builds and writes the files. The CLI gains `--no-sarif` and prints a `SARIF:` line per file.
- Data ownership: `scanner` owns the scan report, SBOM, and SARIF files.
- Deployment: unchanged.
- API versioning: the JSON report schema does not change.
- Version: 0.63.0 to 0.64.0

## Rules

| Condition | Outcome |
|-----------|---------|
| Finding severity `block` | Result level `error` |
| Finding severity `warn` | Result level `warning` |
| Finding severity `info` | No result |
| Package has a lockfile path | Location is that path at line 1 |
| Package has no lockfile path | Location is the repo's first scanned lockfile, else no location |
| Same repo, package, version, check, and reason | Same `partialFingerprints` value |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: SARIF files, `--no-sarif`, and the write failure path.
- Out: upload, and `security-severity` scores.
- Deferred: none.

## Assumptions
- GitHub accepts a lockfile location at line 1. Impact if wrong: the upload rejects the file.

## Risks
- A large repo gives a file over the GitHub upload limit. Likelihood low, impact low. Only warn and block findings become results.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-146 - SARIF output | ravintio-implement | New output writer |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 18 Dec 2026 @ 02:20 AM UTC
