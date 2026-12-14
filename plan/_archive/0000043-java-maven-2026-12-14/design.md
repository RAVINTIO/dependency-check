# Design - 0000043-java-maven

## Feature
- Problem: the scan finds no Maven tree, so a Maven repo gets no report.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000042-java-gradle-2026-12-14/` and code in `src/scanner/`)
- Feature ID: 0000043-java-maven
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-084: As a repo owner, I see each package of a `pom.xml` project scanned, with direct and dev flags.
  - US-085: As a repo owner, I see a skip with a reason when the scan cannot run the resolver.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies. The resolver is the `mvn` program on `PATH`.
- Integrations: the GitHub contents endpoint and the OSV API.

## Architecture Layer
- Latency target: the resolver stops after 600 seconds.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the 50,000,000-character lockfile cap applies.
- Security: the resolver runs only with `--maven`, through `execFile` with no shell. The tree parser quotes no input text in errors.
- Auth: unchanged.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` gains `lib/maven-tree.mjs`. It changes `ecosystems.mjs`, `scan.mjs`, and the CLI.
- The adapter has id `maven` from ADR-0036. Its lockfile names gain `pom.xml`.
- The resolver runs the dependency plugin `tree` goal, pinned at plugin version 3.8.1, with `-B -q`.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. A lockfile entry can name `pom.xml`.
- Version: 0.24.0 to 0.25.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A `pom.xml` with another `pom.xml` in a parent folder | Not listed. The root project resolves it |
| A root `pom.xml` in a local scan with `--maven` | The resolver runs in its folder |
| A root `pom.xml` in a local scan without `--maven` | Skip: the reason names `--maven` |
| A root `pom.xml` in a GitHub-mode scan | Skip with no fetch: the resolver runs on local scans only |
| The resolver exits non-zero, is missing, or passes 600 seconds | Skip with the cause |
| A tree line at depth 1 | Direct |
| A tree line with scope `test` | Dev, unless another line of the package reads runtime |
| A module coordinate line, or a child that names a module | No record |
| A tree line the parser cannot read | `LockfileError` with the line number |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: local `pom.xml` projects resolved with `--maven`. Skips with reasons everywhere else.
- Out: running Maven without the person's request.
- Deferred: GitHub-mode resolution through a clone. Backlog entry.

## Assumptions
- The root `pom.xml` lists every module. Impact if wrong: a module outside the reactor goes unscanned.

## Risks
- Maven runs build extensions from the scanned repo. Likelihood medium, impact high. The resolver runs only with `--maven`, and the docs name the risk.
- A nested `pom.xml` outside the reactor goes unscanned. Likelihood low, impact medium. The docs say the root project must list its modules.

## Dependencies
- Upstream: GitHub REST API and the OSV API.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-088 - Maven resolver | ravintio-implement | Tree parser and child process |
| REQ-089 - Resolver skips | ravintio-implement | Skip reasons in the scan flow |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 14 Dec 2026 @ 12:11 AM UTC
