# Design - 0000062-maven-github-mode

## Feature
- Problem: a GitHub-mode scan skips each root `pom.xml`, even with `--maven`.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000065-action-commit-lookup-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000062-maven-github-mode
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-113: As an organisation owner, I see Maven packages in a GitHub-mode scan with `--maven`.
  - US-114: As an organisation owner, I trust that the archive writes stay in a scratch folder that the scan removes.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the GitHub tarball endpoint and the local `mvn`.

## Architecture Layer
- Latency target: one archive fetch per repo with a root `pom.xml`, and the ADR-0037 resolver limit per pom.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the archive caps of 64 MB packed and 256 MB unpacked.
- Security: each entry path must stay inside the scratch folder. Only regular files write, with no links. The scan removes the folder after the repo.
- Auth: the token reaches the GitHub API only, as for imports.
- Data classification: internal.
- Observability: a skip names the archive cause.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` changes `repo-archive.mjs` and `scan.mjs`.
- The archive client gains `extract(owner, repo, dir)`. A GitHub source gains a `cleanup` step that the scan runs after the repo.
- Without `--maven`, a GitHub-mode root `pom.xml` takes the `MAVEN_OFF` reason, as a local one does.
- Data ownership: `scanner` owns the scan report, SBOM files, and scratch folders.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.38.0 to 0.39.0

## Rules

| Condition | Outcome |
|-----------|---------|
| GitHub mode, `--maven`, a root `pom.xml` | The scan extracts the archive once per repo and resolves the pom folder |
| An entry path with `..`, a leading `/`, or a backslash | The extract fails, and each pom skips with the cause |
| A link or other non-file entry | The extract skips it |
| A failed fetch or an archive past its caps | Each pom skips with the cause |
| The repo scan ends | The scan removes the scratch folder |
| No `--maven` | Each pom skips with `MAVEN_OFF` |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: GitHub-mode root `pom.xml` files with `--maven`.
- Out: a sandbox for the Maven run.
- Deferred: none.

## Assumptions
- The archive holds the default branch. Impact if wrong: a tree that differs from the paths.

## Risks
- Maven runs build extensions from each repo on the scan host. Likelihood medium, impact high. The opt-in flag and its warning stand, and the docs repeat them.
- A crafted archive writes outside the scratch folder. Likelihood low, impact high. The extract checks each path.

## Dependencies
- Upstream: GitHub REST API, local `mvn`.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-117 - Archive resolve | ravintio-implement | Scan wiring and cleanup |
| REQ-118 - Safe extract | ravintio-implement | Archive path checks |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 03:49 AM UTC
