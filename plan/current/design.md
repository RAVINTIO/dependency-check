# Design - 0000012-policy-reachability

## Feature
- Problem: The scanner applies no team policy, flags no unused dependency, and weighs an advisory on a dev-only package like a runtime one.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000011-licence-sbom-2026-12-13/` and code in `src/scanner/`)
- Feature ID: 0000012-policy-reachability
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-052: As a repo owner, I see whether the scan read my source imports.
  - US-053: As a repo owner, I see points on a direct dependency that no source file imports.
  - US-054: As a repo owner, I see a lower weight on an advisory for a dev-only package.
  - US-055: As a repo owner, I allow a package or one version for a run, while blocks still block.
- Acceptance criteria confirmed: 7 (AC-1 to AC-7 in `feature-brief.md`)
- Constraints: zero runtime dependencies. Reasons carry constants and package names only.
- Integrations: the GitHub repo archive.

## Architecture Layer
- Latency target: 1 archive download per GitHub repo, none for a local folder.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: 64 MB compressed, 256 MB unpacked, 20,000 source files, 1 MB per file.
- Security: the token goes to the API host only. The client follows the redirect by hand with no Authorization header.
- Data privacy: the scan keeps only imported package names, never source text.
- Observability: `importScan` on each scanned repo entry, and one finding per rule.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds these modules:
  - `lib/imports.mjs`, the import reader and the local folder walk
  - `lib/repo-archive.mjs`, the GitHub archive client
  - `lib/checks/unused-dependency.mjs`, the rule
- `lib/tarball.mjs` exports its tar walker, capped body reader, and capped gunzip.
- `scanLockfile` reads the imports of each source and passes them to the checks in the per-repo context.
- The known-vulnerability check halves an advisory warn on a dev-only package.
- `runScan` applies the allowlist after scoring. A block finding keeps the block.
- The repo entry gains `importScan`. The proposal sits at `src/scanner/docs/migrations/proposed-repo-import-scan.md`.
- Data ownership: `scanner` owns the scan report and SBOM files. Findings gain the check ids `unused-dependency` and `allowlist`.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`. The data contract moves to 1.4.0.
- Version: 0.12.0 to 0.13.0

## Rules

| Condition | Decision | Points |
|-----------|----------|--------|
| A direct runtime dependency that no source file or root script imports | warn | 10 |
| An advisory warn on a dev-only package | warn | half, rounded down |
| A package version on the allowlist with no block finding | allow | info, 0 |

- A `@types/` package never gets the unused rule. Nor does a dev dependency.
- The root `package.json` scripts count as imports, so a CLI used in a script passes.
- A KEV listing or malware still blocks a dev-only package.
- The transitive area stays met: the scan scores every lockfile entry and reports its depth.

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: the import reader, the archive client, the unused rule, the dev-only weight, the allowlist, and the flags.
- Out: function-level reachability, other languages, and plugin names in config files.
- Deferred: none.

## Assumptions
- Most repos load their runtime packages with static specifiers. Impact if wrong: a computed load gets 10 points.

## Risks
- The import reader misses a computed load. Likelihood medium, impact low. The rule gives 10 points and never warns alone.
- A hostile archive exhausts memory. Likelihood low, impact medium. Byte, file, and count caps stop the read.
- The token leaks to the archive host. Likelihood low, impact high. A manual redirect with no Authorization header.
- An allowlist hides a real threat. Likelihood low, impact high. A block finding keeps the block.

## Dependencies
- Upstream: npm registry, GitHub REST API and archive host, OSV, EPSS, KEV, deps.dev, npm-high-impact on GitHub.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-057 - source-imports | ravintio-implement | Import reader, folder walk, and archive client |
| REQ-058 - unused-reachability | ravintio-implement | Unused rule and dev-only weight |
| REQ-059 - allowlist | ravintio-implement | Allowlist, flags, wiring, and docs |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 03:58 AM UTC
