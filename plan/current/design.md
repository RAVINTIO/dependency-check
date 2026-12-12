# Design - 0000027-bug-hunt-round-4

## Feature
- Problem: the report writer and the CLI trust their surroundings. Planted links, odd names, closed pipes, and mistyped paths give wrong files, exit codes, or reports.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000026-bug-hunt-round-3-2026-12-12/` and code in `src/scanner/`)
- Feature ID: 0000027-bug-hunt-round-4
- Discovery: see `plan/current/discovery.md`
- Track: light

## Product Layer
- User stories:
  - US-020: As a repo owner, I get private report files that never replace another file.
  - US-021: As a repo owner, I read a report that no package name can restyle with a link or a terminal code.
  - US-022: As a CI owner, I get an exit code that matches the scan, whatever the pipe or path.
- Acceptance criteria: each confirmed bug in discovery has a failing test that then passes. Each EDGE-OK case from the hunt has a regression test.
- Constraints: zero runtime dependencies. The report keeps `schemaVersion: 1`.
- Integrations: unchanged.

## Architecture Layer
- Latency target: unchanged.
- Availability target: not applicable to a local CLI.
- Scalability target: unchanged.
- Security: report files get mode 0600 and a random temporary name opened with exclusive create. A report never replaces an existing file.
- Data privacy: other local users cannot read a report.
- Observability: a closed output pipe no longer prints a stack trace.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner`: fixes in `lib/report.mjs`, `lib/scan.mjs`, and `bin/dependency-check.mjs`.
- Data ownership: unchanged.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`.
- Version: 0.3.4 (patch bump from 0.3.3)

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: the 9 confirmed bugs in discovery, R-1 to R-5 and C-1 to C-4. R-5 closes backlog 0000015.
- In: regression tests for the EDGE-OK cases.
- Out: C-5, reading `npm-shrinkwrap.json`. It changes which file the scan reads, so it goes to the backlog.
- Deferred: none.

## Assumptions
- A report folder sits on a file system that supports hard links. Impact if wrong: the write fails with exit 2 and a clear error.

## Risks
- A report name gains a `-1` suffix when its timestamp name exists. Likelihood low, impact low. The usage doc names the rule.

## Dependencies
- Upstream: unchanged.
- Downstream: round 5 builds on these fixes.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-019 - report-writer | ravintio-implement | File mode, exclusive create, unique names, cleanup, and Markdown escape fixes |
| REQ-020 - cli-exit-rules | ravintio-implement | Pipe errors, path checks, and early option checks |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 10:29 AM UTC
