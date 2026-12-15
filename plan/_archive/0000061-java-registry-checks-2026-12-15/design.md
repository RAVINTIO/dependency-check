# Design - 0000061-java-registry-checks

## Feature
- Problem: Maven packages skip the licence and maintenance checks.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000060-dotnet-registry-checks-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000061-java-registry-checks
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-122: As a Java project owner, I see licence and maintenance findings for Maven packages.
  - US-123: As a Gradle project owner, I see the SHA-256 hashes from `gradle/verification-metadata.xml` on my records.
- Acceptance criteria confirmed: 4 (AC-1 to AC-4 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the deps.dev version API.

## Architecture Layer
- Latency target: one deps.dev read per Maven package version per scan.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: bodies cap at 2,000,000 bytes.
- Security: the client checks each Maven package name and version before any request, encodes both, and sends no token.
- Auth: none for this host.
- Data classification: internal.
- Observability: a failed read gives a maintenance info finding.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds a deps.dev `maven` client to the `infos` map in `scan.mjs`.
- `gradle-verification.mjs` reads `gradle/verification-metadata.xml`. The Maven adapter names it as the optional companion of `gradle.lockfile`.
- An adapter may mark a companion optional. A missing optional companion gives no note, so the Gradle note stays.
- `LICENCE_ECOSYSTEMS` gains Maven.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.45.0 to 0.46.0

## Rules

| Condition | Outcome |
|-----------|---------|
| deps.dev lists one licence | The licence check judges it |
| deps.dev lists several licences | The check joins them with `AND` |
| deps.dev lists `non-standard` | The check judges it, so it warns as outside the lists |
| deps.dev lists none | The no-licence warn |
| A 404 | No finding from either check |
| A failed read | No licence finding. A maintenance info finding |
| `isDeprecated: true` | A maintenance warn at the deprecated weight, with the reason "version deprecated on its registry" |
| A `verification-metadata.xml` component with a `.jar` or `.aar` artifact | Its `sha256` values become the record's integrity |
| No `verification-metadata.xml` | Records keep no hash, and the Gradle note stays |
| A `verification-metadata.xml` that does not read | A note names the cause, and records keep no hash |
| A GitHub `SOURCE_REPO` link | The maintenance check reads its Scorecard, as for C++ and PyPI |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: Java licence and maintenance checks.
- Out: Java reputation and registry identity checks.
- Deferred: none.

## Assumptions
- deps.dev lists every licence that applies to a version. Impact if wrong: a tier may differ.

## Risks
- A scan of a large Java project spends one deps.dev read per Maven package. Likelihood medium, impact low. The cache keeps one read per version per scan.

## Dependencies
- Upstream: deps.dev.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-126 - Java checks | ravintio-implement | Client wiring |
| REQ-127 - Gradle hashes | ravintio-implement | Companion reader |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 04:26 AM UTC
