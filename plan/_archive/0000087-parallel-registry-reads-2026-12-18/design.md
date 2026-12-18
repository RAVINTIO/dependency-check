# Design - 0000087-parallel-registry-reads

## Feature
- Problem: check prepare steps and package scoring run one at a time.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000086-registry-cache-2026-12-18/` and code in `src/scanner/`)
- Feature ID: 0000087-parallel-registry-reads
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-145: As a CI owner, I scan a large lockfile in less time. No registry sees more than 8 reads in flight from one scan.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: unchanged hosts.

## Architecture Layer
- Latency target: a lockfile of many packages takes less wall time than in 0.66.0.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: at most 8 requests in flight per host.
- Security: unchanged. The token stays on the GitHub fetch.
- Auth: unchanged.
- Data classification: unchanged.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `limit.mjs` gains `limitPerHost`, a fetch wrapper. `runScan` wraps both its feed fetch and its GitHub fetch. `prepareChecks` starts every prepare step at once. `scanRepo` scores packages with `mapLimit` at 8.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: the JSON report schema does not change.
- Version: 0.66.0 to 0.67.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A host has fewer than 8 requests in flight | The request starts |
| A host has 8 requests in flight | The request waits for the first free slot, in arrival order |
| A request settles, with an answer or an error | Its slot frees |
| A URL has no host | The request starts with no cap |
| A prepare step throws | Its check maps to a failure finding, and the others go on |
| Packages score in parallel | The report keeps the lockfile order |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: the per-host cap, parallel prepare steps, and parallel package scoring.
- Out: parallel repos, and a cap flag.
- Deferred: none.

## Assumptions
- Checks share no state that needs a fixed order between prepare steps. Impact if wrong: a finding changes between runs.

## Risks
- A registry rate-limits the higher load. Likelihood low, impact medium. Each host sees at most 8 requests in flight, the same cap the largest check used alone.

## Dependencies
- Upstream: 0000086 registry read cache.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-149 - Parallel registry reads | ravintio-implement | Scan loop and fetch wrapper change |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 18 Dec 2026 @ 02:38 AM UTC
