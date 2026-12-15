# Design - 0000064-dart-registry-checks

## Feature
- Problem: Dart packages skip the licence and maintenance checks.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000063-swift-registry-checks-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000064-dart-registry-checks
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-125: As a Dart project owner, I see licence and maintenance findings for hosted packages.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the pub.dev package and score APIs.

## Architecture Layer
- Latency target: two pub.dev reads per package name per scan.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: bodies cap at 10,000,000 bytes.
- Security: the client checks each name and version before any request, encodes the name, and sends no token.
- Auth: none for this host.
- Data classification: internal.
- Observability: a failed read gives a maintenance info finding.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds `pub-info.mjs`, a release-data client, to the `infos` map in `scan.mjs`.
- `LICENCE_ECOSYSTEMS` gains Pub.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.47.0 to 0.48.0

## Rules

| Condition | Outcome |
|-----------|---------|
| One `license:` tag apart from `fsf-libre`, `osi-approved`, and `unknown` | The licence check judges it |
| Several such tags | The check joins them with `AND` |
| No such tag | The no-licence warn |
| A 404 | No finding from either check |
| A git package | No finding from either check |
| A failed read of either endpoint | No licence finding. A maintenance info finding |
| `isDiscontinued: true` or a retracted version | A maintenance warn at the deprecated weight, with the reason "package discontinued or version retracted on pub.dev" |
| A GitHub `repository` or `homepage` in the version pubspec | The maintenance check reads its Scorecard |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: Dart licence and maintenance checks for hosted packages.
- Out: git packages. Dart reputation and registry identity checks.
- Deferred: none.

## Assumptions
- The latest version licence matches the locked version. Impact if wrong: a tier may differ.

## Risks
- A package from a private Pub host shares a name with a pub.dev package. Likelihood low, impact low. The lockfile reader drops the hosted URL, so the docs state that pub.dev answers for every hosted package.

## Dependencies
- Upstream: pub.dev.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-129 - Dart checks | ravintio-implement | Client wiring |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 04:38 AM UTC
