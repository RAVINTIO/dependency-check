# Design - 0000041-dotnet

## Feature
- Problem: the scan finds no .NET lockfile, so a .NET repo gets no report.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000040-php-2026-12-13/` and code in `src/scanner/`)
- Feature ID: 0000041-dotnet
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-080: As a repo owner, I see each `packages.lock.json` package scanned, with direct flags and hashes.
  - US-081: As a repo owner, I see NuGet advisories and `pkg:nuget` SBOM entries for .NET packages.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the GitHub contents endpoint and the OSV API.

## Architecture Layer
- Latency target: no extra contents call. `packages.lock.json` needs no companion.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the 50,000,000-character lockfile cap applies.
- Security: the parser uses `JSON.parse`, keeps records in a `Map`, and quotes no input text in errors.
- Auth: unchanged.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/nuget-lock.mjs`. It changes `ecosystems.mjs` and `known-vulnerability.mjs`.
- The adapter has id `nuget`, OSV ecosystem `NuGet`, and purl type `nuget`.
- Each `contentHash` becomes an SRI `sha512-` token.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: the `ecosystem` field gains `nuget`. The data contract moves to 1.12.0.
- Version: 0.22.0 to 0.23.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A package under any framework key | One runtime record per name and version |
| `type` is `Direct` under any framework | Direct, at depth 1 |
| `type` is `Project` | No record |
| `contentHash` holds base64 | An SRI `sha512-` integrity |
| Two names that differ in case only | One record, under the first spelling |
| An OSV entry name that differs in case | The fix check matches it |
| `version` other than 1 or 2 | `LockfileError` naming the version |
| Text that is not JSON, or a package with no string `resolved` | `LockfileError` with no input text |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: `packages.lock.json`. OSV, hash, and SBOM checks for .NET packages.
- Out: `Project` entries and `.csproj` files with no lockfile.
- Deferred: licence and maintenance checks for .NET. Backlog entry.

## Assumptions
- A package keeps one version across target frameworks. Impact if wrong: the scan reports each version once.

## Risks
- A .NET repo with no lockfile gets no report. Likelihood high, impact medium. Lockfiles are opt-in, and the docs say so.
- A dev-only package reads runtime. Likelihood medium, impact low. Runtime is the strict side.

## Dependencies
- Upstream: GitHub REST API and the OSV API.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-084 - NuGet lockfiles | ravintio-implement | JSON parser across frameworks |
| REQ-085 - .NET checks | ravintio-implement | OSV ecosystem, name case, and purl wiring |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 11:59 PM UTC
