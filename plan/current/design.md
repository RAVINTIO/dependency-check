# Design - 0000081-go-swift-reputation

## Feature
- Problem: Go and Swift packages get no reputation finding.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000080-maven-central-checksums-2026-12-16/` and code in `src/scanner/`)
- Feature ID: 0000081-go-swift-reputation
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-139: As a Go or Swift project owner, I see a warn on a new package whose repo has no stars and no forks.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the deps.dev package and project APIs, and the GitHub repos API.

## Architecture Layer
- Latency target: one deps.dev read per Go package, and one repo read per young Go package. One GitHub read per Swift repo.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: the GitHub read carries the scan token only to the GitHub API base. Owner and repo must match a strict pattern.
- Auth: the existing GitHub token, if set.
- Data classification: internal.
- Observability: a failed read gives an `info` reputation finding.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `RegistryStats` gains `stars` and `forks`. A missing value is null.
- `reputationFindings` gains a no-stars rule. It fires only when downloads and dependents are both unknown, so earlier ecosystems keep their results.
- `registry-data.mjs` gains a Go stats client over deps.dev and a Swift stats client over GitHub.
- `GO` and `SWIFT` join `REPUTATION_ECOSYSTEMS`. `scan.mjs` passes the GitHub fetch, base, and token to the Swift client.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change.
- Version: 0.60.0 to 0.61.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A Go record | Read its earliest deps.dev publish time |
| A Go module on `github.com` first published in the last 365 days | Read the deps.dev project for stars and forks |
| A Swift record on `github.com` | Read the GitHub repo for its creation time, stars, and forks |
| No download or dependents data, 0 stars, 0 forks, and 90 days old or less | Warn at 5 points |
| A failed read | An `info` finding |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: a no-stars reputation rule. Go stats from deps.dev. Swift stats from GitHub.
- Out: Go modules outside `github.com`. Go and Swift downloads and dependents.
- Deferred: none.

## Assumptions
- deps.dev keeps `starsCount` and `forksCount` in its project record. Impact if wrong: a Go package gets no finding.

## Risks
- A new private-company Go module has no stars by nature. Likelihood medium, impact low. The warn carries 5 points only, below the default threshold.
- GitHub rate-limits Swift reads with no token. Likelihood medium, impact low. A failed read gives an `info` finding.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-143 - Go and Swift reputation | ravintio-implement | Stats clients and a reputation rule |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 16 Dec 2026 @ 09:18 PM UTC
