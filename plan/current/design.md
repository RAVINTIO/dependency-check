# Design - 0000053-yarn-workspace-manifests

## Feature
- Problem: Yarn workspace members' dependencies never read direct, and dev flags read false.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000069-stackage-snapshot-read-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000053-yarn-workspace-manifests
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-105: As a repo owner, I see workspace members' dependencies as direct, with dev flags.
  - US-106: As a repo owner, I see the old note when the scan can't read every member.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the GitHub contents endpoint.

## Architecture Layer
- Latency target: one contents call per member manifest, at most 500 per lockfile.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the walk entry cap applies to the local manifest list.
- Security: globs match path segments only, with no regex built from input. Member paths stay below the lockfile folder.
- Auth: unchanged.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/workspaces.mjs`. It changes `manifest.mjs`, `lockfile-search.mjs`, and `scan.mjs`.
- `parseManifest` gains `name` and `workspaceGlobs`. Each lockfile item gains `listPaths`, the repo paths of every `package.json`.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.20.0.
- Version: 0.34.0 to 0.35.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A root manifest with workspace globs | The scan matches `{glob}/package.json` against the repo paths below the lockfile folder |
| A `*` segment | Matches one path segment that does not start with a dot |
| A `**` segment | Matches zero or more segments |
| A glob that starts with `!` | Removes its matches |
| More than 500 matches | The scan reads none, and the old note stays |
| Every member read | The scan merges each member's fields into the root manifest and clears the workspace flag. The note counts the members |
| Any member unread, or no match | The scan merges what it read and keeps the workspace flag, so dev flags stay unknown and the old note stays |
| A member's own name | Leaves the direct set |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: classic Yarn workspace members below the lockfile folder.
- Out: Yarn 2+, pnpm, and nested workspaces.
- Deferred: none.

## Assumptions
- Members sit in folders below the lockfile. Impact if wrong: the old note stays.

## Risks
- A repo with hundreds of members spends one contents call each. Likelihood medium, impact low. The 500 cap bounds it.
- A member that a glob misses keeps its packages out of the direct set. Likelihood low, impact low. The note counts the members read.

## Dependencies
- Upstream: GitHub REST API.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-109 - Member manifests | ravintio-implement | Glob match and manifest merge |
| REQ-110 - Safe fallback | ravintio-implement | Scan wiring and fallback rules |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 03:26 AM UTC
