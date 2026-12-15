# Design - 0000067-sbt-resolver

## Feature
- Problem: sbt repos with no lock plugin get no report.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000066-hex-registry-checks-2026-12-15/` and code in `src/scanner/`)
- Feature ID: 0000067-sbt-resolver
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-127: As a Scala project owner, I see a report for a `build.sbt` project with no lock plugin.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies. sbt runs only on request.
- Integrations: the local `sbt` program.

## Architecture Layer
- Latency target: one sbt run per root `build.sbt`, at most 600 seconds.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: sbt output caps at 16 MiB.
- Security: the resolver runs `sbt` through `execFile` with no shell, only with `--sbt`. Docs warn that sbt runs build code from the repo.
- Auth: none.
- Data classification: internal.
- Observability: each failure gives a skip with a reason.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds `sbt-classpath.mjs`, with the classpath parser, the resolver, and the root filter.
- The Maven adapter lists `build.sbt`, which arrives as the resolver's output.
- `scan.mjs` takes `resolveSbt` beside `resolveMaven`, in local and GitHub mode. GitHub mode shares the repo archive checkout of ADR-0052.
- The CLI gains `--sbt`.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no schema change. The data contract stays 1.21.0.
- Version: 0.49.0 to 0.50.0

## Rules

| Condition | Outcome |
|-----------|---------|
| A root `build.sbt` with `--sbt` | sbt runs in its folder, and each Coursier jar gives a Maven record |
| A root `build.sbt` without `--sbt` | A skip: "build.sbt needs the sbt resolver: pass --sbt to run it" |
| A `build.sbt` beside `build.sbt.lock` | The lock reads, and the `build.sbt` gives no entry |
| A `build.sbt` under a folder with a `build.sbt` | No entry, as the root project resolves it |
| No `sbt` on `PATH` | A skip that names the missing program |
| A failing sbt run | A skip with the exit code |
| A run past 600 seconds | A skip that names the limit |
| Resolved records | No direct flag, so a note says so |

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: the `--sbt` resolver in local and GitHub mode.
- Out: jar hashes. Test scope packages.
- Deferred: none.

## Assumptions
- sbt prints Coursier cache paths with a `/maven2/` segment. Impact if wrong: a jar gives no record.

## Risks
- sbt runs build code from the scanned repo. Likelihood medium, impact high. It runs only with `--sbt`, and the docs warn as for `--maven`.

## Dependencies
- Upstream: the local `sbt` program.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-131 - sbt resolver | ravintio-implement | Resolver and wiring |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 04:49 AM UTC
