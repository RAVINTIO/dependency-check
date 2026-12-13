# Design - 0000054-pnpm-11-lockfile

## Feature
- Problem: a pnpm 11 lockfile, `lockfileVersion` 13.0, reads as unread, so the run exits 4.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000052-pnpm-yarn-berry-2026-12-13/` and code in `src/scanner/`)
- Feature ID: 0000054-pnpm-11-lockfile
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-068: As a repo owner, I see a pnpm 11 `pnpm-lock.yaml` scanned, with direct and dev flags from its projects.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero runtime dependencies.
- Integrations: the GitHub contents endpoint, for the lockfile only.

## Architecture Layer
- Latency target: no extra contents call.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: the 50,000,000-character lockfile cap applies.
- Security: catalog lookups use own-key checks on maps with no prototype.
- Auth: unchanged.
- Data classification: internal.
- Observability: unchanged.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` changes `lib/pnpm-lock.mjs` only.
- A 13.x document maps onto the 9.x shape, then the 9.x rules run:
  - `projects` become `importers`, with each value turned into a version.
  - `packages` serve as both `packages` and `snapshots`. A top-level `integrity` moves into `resolution`.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: no report field changes. The data contract stays at 1.6.0.
- Version: 0.16.0 to 0.17.0

## Rules

| Condition | Outcome |
|-----------|---------|
| `lockfileVersion` 13.x | The 13.x mapping runs, then the 9.x rules |
| A project value `catalog:` or `catalog:{name}` | The version comes from `settings.catalogs`, from the named or the `default` catalog. A string or a `{version}` map counts |
| A catalog reference with no entry | No root. The dependency adds nothing |
| A plain version | That version |
| `npm:real@version` | The `real@version` node |
| `{specifier, version}` | Its `version`, as in 9.x |
| `workspace:`, `link:`, or `runtime:` value | No root and no record |
| A package key whose version starts with `runtime:` | No record |
| A package entry with `integrity` and no `resolution.integrity` | The entry's `integrity` counts |

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: `lockfileVersion` 13.x, catalogs, plain versions, and `npm:` aliases.
- Out: Bun lockfiles. Workspace and runtime values give no record.
- Deferred: nothing.

## Assumptions
- pnpm 11 keeps one entry per `name@version` with no peer suffix. Impact if wrong: two peer variants merge into one record.

## Risks
- A later pnpm 11 change moves fields again. Likelihood medium, impact medium. An unknown major still fails closed with exit 4.
- A catalog miss drops a root, so a dev-only package could read runtime. Likelihood low, impact low. Runtime is the strict side.

## Dependencies
- Upstream: GitHub REST API, plus every source the checks already use.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-072 - pnpm-11 | ravintio-implement | Projects, catalogs, and packages mapped onto the 9.x rules |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 11:09 PM UTC
