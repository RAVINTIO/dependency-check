# Design - 0000063-swift-registry-checks

## Feature
- Problem: Swift packages skip the licence and maintenance checks.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000061-java-registry-checks-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000063-swift-registry-checks
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-124: As a Swift project owner, I see licence and maintenance findings for GitHub pins.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the deps.dev project API.

## Architecture Layer
- Latency target: one deps.dev project read per GitHub repo per scan, shared with the Scorecard checks.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: bodies cap at 2,000,000 bytes.
- Security: the client takes owner and repo only from a `github.com/owner/repo` name, checks both, encodes them, and sends no token.
- Auth: none for this host.
- Data classification: internal.
- Observability: a failed read gives a maintenance info finding.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds `swift-info.mjs`, a release-data client over the shared deps.dev project client.
- `depsdev.mjs` keeps the `license` string of each project record.
- `defaultChecks` builds one deps.dev project client and hands it to the maintenance check and the Swift client.
- `LICENCE_ECOSYSTEMS` gains Swift.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.46.0 to 0.47.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A `github.com/owner/repo` pin with a project licence | The licence check judges it |
| A project with no licence | The no-licence warn |
| A 404 | No finding from either check |
| A pin on another host | No finding from either check |
| A failed read | No licence finding. A maintenance info finding |
| A found project | The maintenance check reads its Scorecard from the same cached record |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: Swift licence and maintenance checks for GitHub pins.
- Out: pins on other hosts. Swift reputation and registry identity checks.
- Deferred: none.

## Assumptions
- The repo head licence matches the pinned version. Impact if wrong: a tier may differ.

## Risks
- A crafted pin name shapes the deps.dev path. Likelihood low, impact medium. The client checks owner and repo with the existing name pattern.

## Dependencies
- Upstream: deps.dev.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-128 - Swift checks | ravintio-implement | Client wiring |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 04:33 AM UTC
