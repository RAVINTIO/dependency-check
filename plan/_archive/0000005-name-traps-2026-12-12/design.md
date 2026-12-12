# Design - 0000005-name-traps

## Feature
- Problem: The scanner cannot see a mistyped package name or a private name with a public twin. A repo owner installs an attacker's package in both cases.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000004-registry-identity-2026-12-12/` and code in `src/scanner/`)
- Feature ID: 0000005-name-traps
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-029: As a repo owner, I get a list of popular npm names once per scan, so that each name gets compared with them.
  - US-030: As a repo owner, I see a warn for a name one edit from a popular package, so that I catch a mistyped install.
  - US-031: As a repo owner, I see a warn for a private name with a public twin, so that I fix my registry setting.
- Acceptance criteria confirmed: 7 (AC-1 to AC-7 in `feature-brief.md`)
- Constraints: zero runtime dependencies. The GitHub token never goes to GitHub raw content or the registry.
- Integrations: npm-high-impact on `raw.githubusercontent.com`, and the npm registry client from ADR-0015.

## Architecture Layer
- Latency target: 1,000 names compared with 5,000 popular names in under 2 seconds.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: one list download per run. Public lookups share the registry client cache.
- Security: no credential. The list is text that the scanner reads with a pattern and never runs.
- Data privacy: other-host names reach the public registry unless the owner passes `--no-public-lookup`.
- Observability: a list failure appears as an info finding on each package version.
- Cost boundary: not constrained. Both sources are free.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner`: adds `lib/popular.mjs` and `lib/checks/name-traps.mjs`, and wires them in `lib/scan.mjs` and the CLI.
- Data ownership: `scanner` owns the scan report files. Findings gain the check id `name-traps`, and the report shape stays the same.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`, because no field changes.
- Version: 0.5.0 (minor bump from 0.4.0)

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: the popular names client, the typosquat rule, the dependency confusion rule, and the `--no-public-lookup` flag.
- Out: scoped name tricks, non-ASCII homoglyphs, and authenticated lookups on private registries.
- Deferred: none.

## Assumptions
- The npm-high-impact list stays at its path and keeps one quoted name per line. Impact if wrong: the typosquat rule gives an info finding and no warn.

## Risks
- A legitimate name sits one edit from a popular one. Likelihood medium, impact low. The warn is 40 points and never blocks alone.
- A mirror host serves public packages. Likelihood high, impact medium. A twin with the same version and hash gives no confusion finding.
- The public lookup reveals private names to npm. Likelihood medium, impact medium. The `--no-public-lookup` flag stops it.

## Dependencies
- Upstream: npm-high-impact on GitHub, npm registry, OSV, EPSS, KEV, GitHub REST API.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-029 - popular-names | ravintio-implement | HTTP client and text parsing, tested through an injected `fetch` |
| REQ-030 - typosquat-rules | ravintio-implement | Pure string rules |
| REQ-031 - confusion-rules | ravintio-implement | Rules over the shared registry client |
| REQ-032 - name-traps-wiring | ravintio-implement | Scan wiring, the CLI flag, and test fakes |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 02:55 PM UTC
