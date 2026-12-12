# Design - 0000001-scan-skeleton

## Feature
- Problem: The repo owner has no auditable view of the npm package versions that their repos use across GitHub organisations.
- Adoption mode: greenfield (signal: `src/` holds only `README.md`, with no archive and no `docs/about.md`)
- Feature ID: 0000001-scan-skeleton
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As a repo owner, I list every repo across my organisations, so that no repo escapes the scan.
  - US-002: As a repo owner, I see every direct and transitive npm package version per repo, so that each version gets its own score.
  - US-003: As a repo owner, I get allow, warn, or block per package version with the checks that fired, so that each decision is auditable.
  - US-004: As a repo owner, I run one command for the whole scan, so that I can repeat it on demand.
- Acceptance criteria confirmed: 7 (AC-1 to AC-7 in `feature-brief.md`)
- Constraints: zero runtime dependencies. The token comes only from `GITHUB_TOKEN`.
- Integrations: GitHub REST API (`GET /user/repos`, `GET /repos/{owner}/{repo}/contents/{path}`)

## Architecture Layer
- Latency target: score 1,000 lockfile packages in under 2 seconds on a fixture.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: discovery pages at 100 repos per call with no upper repo limit.
- Security: GitHub token from `GITHUB_TOKEN`, sent only to `api.github.com`, never logged. Reports classed as internal. The CLI runs with the owner's own access, so it needs no authorisation model.
- Data privacy: no regulated data. Reports hold repo names and public package metadata. Retention is the owner's choice.
- Observability: progress and skip reasons on stderr. Every decision is in the JSON report.
- Cost boundary: not constrained. GitHub calls stay within the authenticated rate limit of 5,000 calls per hour.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner`: discovers repos, parses npm lockfiles, runs checks, scores, and writes reports.
- Data ownership: `scanner` owns the scan report files in the output folder.
- Deployment: run from a clone with `node src/scanner/bin/dependency-check.mjs`.
- API versioning: the report JSON carries `schemaVersion: 1`.
- Version: 0.1.0 (minor bump from no prior release)

## Component Paths
- src/scanner/
- package.json
- product.yml
- .github/workflows/
- docs/

## Scope
- In: repo discovery, root `package-lock.json` fetch, local scan, v2 and v3 parsing, the check interface, `integrity-missing`, scoring, reports, and the CLI.
- Out: every other north-star check (roadmap rows 2 to 12), other ecosystems, nested lockfiles, a web UI, scheduled runs, and an availability target.
- Deferred: lockfile v1. It blocks scans of npm 6 repos until a later row adds it.

## Assumptions
- Repos keep `package-lock.json` at the root. Impact if wrong: nested lockfiles go unscanned until a later row.
- The token can list repos in every organisation that matters. Impact if wrong: an organisation with SSO enforcement hides its repos until the owner authorises the token.

## Risks
- GitHub rate limits stop a large scan. Likelihood low, impact medium. The CLI reports the limit and exits 3.
- Later check feeds (OSV, deps.dev) are outside the session network allowlist. Likelihood high, impact medium for rows 2 onwards. Tests use recorded fixtures.

## Dependencies
- Upstream: GitHub REST API.
- Downstream: roadmap rows 2 to 12 plug checks into the check interface.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - repo-discovery | ravintio-implement | HTTP client with paging, tested through an injected `fetch` |
| REQ-002 - lockfile-inventory | ravintio-implement | Pure parser, tested against fixtures |
| REQ-003 - decision-and-audit | ravintio-implement | Pure scoring and report code |
| REQ-004 - scan-cli | ravintio-implement | CLI wiring with exit codes |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 02:24 AM UTC
