# Design - 0000073-actions-registry-checks

## Feature
- Problem: GitHub Actions records get no licence or maintenance finding.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000072-private-registry-hosts-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000073-actions-registry-checks
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-130: As a workflow owner, I see licence and maintenance findings for each action I use.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the deps.dev project API, shared with the Swift client.

## Architecture Layer
- Latency target: one deps.dev project read per action repo per scan.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: unchanged.
- Security: the client sends only the `owner/repo` name from the workflow.
- Auth: none.
- Data classification: internal.
- Observability: a failed read gives an `info` maintenance finding.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds `actions-info.mjs`, a release-data client over the shared deps.dev project client.
- `ACTIONS` joins `LICENCE_ECOSYSTEMS`, and `releaseInfoClients` maps `actions` to the new client.
- The licence and maintenance checks use the client as they use the Swift one.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.52.0 to 0.53.0

## Rules

| Condition | Outcome |
|-----------|---------|
| An action whose repo has a deps.dev project record | Licence and Scorecard come from that record |
| A licence outside the allow and review lists | The licence check warns |
| An archived repo or a low Scorecard | The maintenance check warns |
| No deps.dev project record | No finding |
| A failed read | An `info` maintenance finding, and no licence finding |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: licence and maintenance findings for action records.
- Out: reputation and registry identity checks for actions. GitHub API reads.
- Deferred: none.

## Assumptions
- deps.dev holds a project record for most public action repos. Impact if wrong: those actions get no finding.

## Risks
- The repo licence can differ from the licence at the pinned version. Likelihood low, impact low. The docs say the licence comes from the repo.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-134 - Actions registry checks | ravintio-implement | Release-data client |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 11:06 PM UTC
