# Design - 0000024-bug-hunt-round-1

## Feature
- Problem: The parsers trust the shape of lockfiles and advisory records. Odd input crashes or ends the scan, and some reports hold wrong entries.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000003-exploit-priority-2026-12-12/` and code in `src/scanner/`)
- Feature ID: 0000024-bug-hunt-round-1
- Discovery: see `plan/current/discovery.md`
- Track: light

## Product Layer
- User stories:
  - US-011: As a repo owner, I get one correct entry per package version from any lockfile, so that the report matches what npm installs.
  - US-012: As a repo owner, I see a skipped repo with a short safe reason for an odd lockfile, so that the scan goes on.
  - US-013: As a repo owner, I get correct findings from odd advisory records, so that no record crashes the scan or misstates a fix.
- Acceptance criteria: each confirmed bug in discovery has a failing test that then passes. Each EDGE-OK case from the hunt has a regression test.
- Constraints: zero runtime dependencies. The report keeps `schemaVersion: 1`.
- Integrations: unchanged.

## Architecture Layer
- Latency target: 1,000 package versions scored in under 2 seconds with fake feeds, unchanged.
- Availability target: not applicable to a local CLI.
- Scalability target: the scanner refuses a lockfile over 50,000,000 characters before it reads the file.
- Security: error reasons hold no raw lockfile value longer than 80 characters and no control characters.
- Data privacy: unchanged.
- Observability: each refused lockfile appears as a skipped repo with a reason.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner`: fixes in `lib/lockfile.mjs`, `lib/scan.mjs`, `lib/github.mjs`, and `lib/checks/known-vulnerability.mjs`.
- Data ownership: unchanged. Duplicate package versions now merge into one entry, as the data contract states.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`.
- Version: 0.3.1 (patch bump from 0.3.0)

## Component Paths
- src/scanner/
- docs/
- package.json
- product.yml

## Scope
- In: the 14 confirmed bugs in discovery, backlog 0000017, and regression tests for the EDGE-OK cases.
- Out: lockfile v1 support, report file mode, loose semver forms such as `=1.0.0`, and lowercase CVE aliases.
- Deferred: none.

## Assumptions
- npm writes `name` and `version` as strings in every lockfile it produces. Impact if wrong: the scanner refuses a real lockfile with a clear reason.

## Risks
- Merging duplicate entries changes report counts. Likelihood high, impact low. ADR-0010 records the change, and the data contract already states it.

## Dependencies
- Upstream: unchanged.
- Downstream: rounds 2 to 5 build on these fixes.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-011 - lockfile-shapes | ravintio-implement | Parser fixes with fixture tests |
| REQ-012 - safe-lockfile-reads | ravintio-implement | File and body size checks, and safe reasons |
| REQ-013 - advisory-shapes | ravintio-implement | Advisory record guards and display fixes |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 09:33 AM UTC
