# Design - 0000082-weekly-download-sources

## Feature
- Problem: PyPI reputation has no download data, so the spike and unused rules never fire for it.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000081-go-swift-reputation-2026-12-16/` and code in `src/scanner/`)
- Feature ID: 0000082-weekly-download-sources
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-140: As a Python project owner, I see a warn on a young package with a download spike or with heavy downloads and no dependents.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the pypistats.org `recent` API.

## Architecture Layer
- Latency target: one pypistats read per young PyPI package, cached per run.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: the client sends only names that pass the PyPI name pattern.
- Auth: none.
- Data classification: internal.
- Observability: a failed pypistats read leaves downloads null. The deps.dev read still reports its own failure.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `registry-data.mjs` gains a pypistats downloads reader. The PyPI stats client adds its weekly and monthly counts for a young package.
- `reputationFindings` stays as it is. A PyPI record with downloads now takes the spike and unused rules, as npm does.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change.
- Version: 0.61.0 to 0.62.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A young PyPI record | Read `last_week` and `last_month` from pypistats.org |
| 30 days old or more, 1,000 or more monthly, weekly over half the monthly | Warn at 10 points |
| 10,000 or more weekly and 0 dependents | Warn at 10 points |
| A failed or missing pypistats read | Downloads stay null, and the no-dependents rule applies |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: PyPI weekly and monthly downloads from pypistats.org.
- Out: NuGet, RubyGems, and pub weekly downloads, as none of them serves a 7-day count.
- Deferred: none.

## Assumptions
- pypistats.org keeps its `recent` endpoint. Impact if wrong: a PyPI package falls back to the no-dependents rule.

## Risks
- pypistats.org allows 60 calls a minute. Likelihood medium, impact low. Only young packages read it, and a refused read leaves downloads null.
- A young PyPI package with few downloads no longer takes the no-dependents warn. Likelihood medium, impact low. The unused rule covers heavy use, and light use carries little risk.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-144 - PyPI weekly downloads | ravintio-implement | Stats client change |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 17 Dec 2026 @ 01:45 AM UTC
