# Design - 0000079-depsdev-reputation

## Feature
- Problem: PyPI, Java, and .NET packages get no reputation finding.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000078-pub-hex-reputation-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000079-depsdev-reputation
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-136: As a Python, Java, or .NET project owner, I see a warn on a new package that no other package depends on.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the deps.dev package and dependents APIs.

## Architecture Layer
- Latency target: one package read per package. One more read per young package.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: the client sends only names that the deps.dev licence client already sends.
- Auth: none.
- Data classification: internal.
- Observability: a failed read gives an `info` maintenance finding.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `registry-data.mjs` gains a deps.dev stats client per system.
- `reputationFindings` gains a no-dependents rule. It fires only when a record has no download data, so npm, crates, Packagist, and Hex results stay the same.
- `PYPI`, `MAVEN`, and `NUGET` join `REPUTATION_ECOSYSTEMS`. The NuGet client keeps its hashes and gains deps.dev stats.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.58.0 to 0.59.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A PyPI, Maven, or NuGet record | Read its earliest deps.dev publish time |
| A package first published in the last 365 days | Read the dependents of its version |
| No download data, no dependents, and under 91 days old | Warn at 5 points |
| A failed read | An `info` finding |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: A reputation rule for a new package with no dependents and no download data. deps.dev stats for PyPI, Maven, and NuGet records.
- Out: Go reputation, as deps.dev serves no Go dependents. Swift reputation, as deps.dev holds no Swift packages.
- Deferred: none.

## Assumptions
- deps.dev keeps the `:dependents` call in its v3alpha API. Impact if wrong: a package gets no reputation finding.

## Risks
- deps.dev drops the v3alpha dependents call. Likelihood low, impact medium. A 404 gives no finding, so scans keep working.
- A new internal package has no dependents by nature. Likelihood medium, impact low. The warn carries 5 points only, below the default threshold.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-140 - PyPI, Go, Java, and Swift reputation | ravintio-implement | Registry clients and check wiring |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 11:37 PM UTC
