# Design - 0000034-ecosystem-adapters

## Feature
- Problem: The scanner reads one npm lockfile at the repo root, and every module assumes npm. Monorepo lockfiles go unread, workspace dependencies never read as direct, and a scan that reads nothing exits 0.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000012-policy-reachability-2026-12-13/` and code in `src/scanner/`)
- Feature ID: 0000034-ecosystem-adapters
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-056: As a repo owner, I see every lockfile in my repo scanned, with its path.
  - US-057: As a repo owner, I see workspace dependencies marked as direct.
  - US-058: As a CI owner, I see the gate fail when a lockfile goes unread.
  - US-059: As a maintainer, I add an ecosystem through one adapter, and each check states the ecosystems it serves.
- Acceptance criteria confirmed: 6 (AC-1 to AC-6 in `feature-brief.md`)
- Constraints: zero runtime dependencies. Reasons carry constants and paths only.
- Integrations: the GitHub tree and contents endpoints.

## Architecture Layer
- Latency target: 1 tree call per GitHub repo, plus 1 contents call per lockfile.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: 100 lockfiles per repo, 200,000 walk entries per local folder.
- Security: the token goes to the API host only. Lockfile paths come from the tree, and the client encodes each path segment.
- Auth: a GitHub token in `GITHUB_TOKEN`, sent as a bearer token to the API host only.
- Data classification: internal. The report holds repo names, lockfile paths, and public package names, never file contents.
- Observability: a `lockfiles` list on each repo entry, with a status and a skip reason.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds these modules:
  - `lib/ecosystems.mjs`, the adapter registry and the npm adapter
  - `lib/lockfile-search.mjs`, the tree filter and the local folder walk
- `lib/github.mjs` gains `listTree`, and `fetchLockfile` takes a path.
- `lib/lockfile.mjs` adds workspace folder dependencies to `rootDependencies`.
- `scan.mjs` scans each lockfile of a repo. Each lockfile gets its own check context, and the import read runs once per repo.
- Each check gains `ecosystems`. `scorePackage` skips a check that does not name the package's ecosystem.
- The CLI adds `--allow-skips` and exit code 4.
- The repo entry gains `lockfiles`. Packages gain `ecosystem` and `lockfile`. The proposal sits at `src/scanner/docs/migrations/proposed-lockfile-paths.md`.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`. The data contract moves to 1.5.0.
- Version: 0.13.0 to 0.14.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A path whose base name matches an adapter lockfile name, with no `node_modules` segment | The scan reads it |
| More than 100 matching paths | The first 100 in path order scan. The rest record `lockfile limit reached` |
| A truncated GitHub tree, an incomplete local walk, or a failed tree call | Each listed lockfile scans. One skip per lockfile name records the reason, with a `**` path such as `**/package-lock.json` |
| No lockfile in a repo | The repo records `no lockfile`. The gate ignores it |
| A found lockfile that fails to fetch, read, or parse | The lockfile records a skip with its reason |
| At least one skipped lockfile, or no scanned lockfile in the run | Exit 4, unless an error gives exit 2, a rate limit gives exit 3, or a block gives exit 1 |
| `--allow-skips` | Exit 4 becomes 0 |

- A repo entry reads `scanned` when at least one lockfile scans. Otherwise it reads `skipped` with the first reason.
- A tree or listing error marks the repo skipped. The gate counts it as an unread lockfile.
- Workspace folders are `packages` keys with no `node_modules` segment, other than the root key.

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: the adapter registry, the check ecosystem field, the lockfile search, the report fields, workspace direct dependencies, exit code 4, and `--allow-skips`.
- Out: other npm lockfile forms, other ecosystems, and a folder filter.
- Deferred: none.

## Assumptions
- Most monorepos hold fewer than 100 lockfiles. Impact if wrong: extra lockfiles record a skip, and the run exits 4.

## Risks
- Test fixture lockfiles add noise to a repo report. Likelihood medium, impact low. Each package names its lockfile, so a reader can filter.
- Exit 4 breaks a CI job that expects 0, 1, 2, or 3. Likelihood medium, impact medium. The usage doc names the code, and `--allow-skips` restores 0.
- A crafted tree path escapes the repo in the contents URL. Likelihood low, impact medium. The client encodes each segment and refuses dot segments.
- Many lockfiles exhaust the GitHub rate limit. Likelihood low, impact medium. The 100-lockfile cap bounds the calls.

## Dependencies
- Upstream: GitHub REST API, plus every source the checks already use.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-060 - ecosystem-seam | ravintio-implement | Adapter registry, check ecosystem field, and package fields |
| REQ-061 - lockfile-search | ravintio-implement | Tree listing, folder walk, per-lockfile scan, and report fields |
| REQ-062 - workspace-direct | ravintio-implement | Workspace entries in the direct set |
| REQ-063 - fail-closed-gate | ravintio-implement | Exit code 4, the flag, and docs |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 01:50 PM UTC
