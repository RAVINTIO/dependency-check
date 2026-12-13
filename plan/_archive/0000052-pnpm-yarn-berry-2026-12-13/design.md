# Design - 0000052-pnpm-yarn-berry

## Feature
- Problem: a `pnpm-lock.yaml` goes unfound, and a Yarn 2+ `yarn.lock` reads as unread, so the run exits 4. Both forms are YAML, and the scanner has no YAML reader.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000035-npm-lockfile-forms-2026-12-13/` and code in `src/scanner/`)
- Feature ID: 0000052-pnpm-yarn-berry
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-064: As a repo owner, I see a lockfile with YAML the reader can't handle reported unread with a line number.
  - US-065: As a repo owner, I see a `pnpm-lock.yaml` scanned, with direct and dev flags from its importers.
  - US-066: As a repo owner, I see a Yarn 2+ `yarn.lock` scanned, with direct and dev flags from `package.json`.
  - US-067: As a repo owner, I see a Yarn 2+ package get an info finding for its hash, not a 20-point warn.
- Acceptance criteria confirmed: 5 (AC-1 to AC-5 in `feature-brief.md`)
- Constraints: zero runtime dependencies. Reasons carry constants, line numbers, and versions only.
- Integrations: the GitHub contents endpoint, for the lockfile and, for `yarn.lock` only, its `package.json`.

## Architecture Layer
- Latency target: no extra contents call for `pnpm-lock.yaml`. A Yarn 2+ `yarn.lock` keeps its one `package.json` read.
- Availability target: not applicable to a local CLI. Recorded in scope.
- Scalability target: a generated 5000-package `pnpm-lock.yaml` parses in under 1 second. The 50,000,000-character lockfile cap applies.
- Security: the YAML reader builds maps with no prototype and caps flow nesting at 32. It refuses anchors, aliases, tags, and duplicate keys.
- Auth: unchanged.
- Data classification: internal. The report holds package names and reasons, never file contents.
- Observability: unread reasons name the YAML line or the lockfile version.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components: `scanner` adds these modules:
  - `lib/yaml-subset.mjs`, a reader that returns plain objects, arrays, and strings for each document
  - `lib/pnpm-lock.mjs`, the pnpm parser for versions 5.x, 6.x, and 9.x
  - `lib/yarn-berry.mjs`, the Yarn 2+ entry reader
- `lib/yarn-lock.mjs` sends a `__metadata` lockfile to the Berry reader. Both readers feed one shared graph step for records, reach, direct, and dev.
- `lib/ecosystems.mjs`: the npm adapter adds `pnpm-lock.yaml` to its names. `manifestFor` returns null for it.
- `lib/score.mjs`: `unhashedSource` names `Yarn 2+` for a Berry resolution. The integrity and registry identity checks give their info finding with a reason for that source.
- Data ownership: `scanner` owns the scan report and SBOM files.
- Deployment: unchanged.
- API versioning: the report keeps `schemaVersion: 1`. No report field changes, so the data contract stays at 1.6.0.
- Version: 0.15.0 to 0.16.0

## Rules

| Condition | Outcome |
|-----------|---------|
| YAML with an anchor, alias, tag, block scalar, `?` key, tab indent, or a flow node over two lines | Unread: `YAML line N: {form} is not supported` |
| A document that is one flow node over many lines, as pnpm 11 writes | Read whole. Errors name its first line |
| A duplicate key in one map | Unread, with the line named |
| Flow nesting deeper than 32 | Unread, with the line named |
| A scalar | Stays a string. No number or boolean coercion |
| `pnpm-lock.yaml` with `lockfileVersion` 5.x, 6.x, or 9.x | The pnpm parser reads it |
| Any other `lockfileVersion` | Unread: `pnpm lockfile version {v} is not supported` |
| A pnpm 9 file with two documents | Both scan. The env document's packages read dev, and its direct names read direct |
| A pnpm file with no `importers` | The top-level `dependencies` maps count as importer `.` |
| A pnpm package key | Name and version come from the key, after the peer suffix goes. A `name` or `version` field wins over the key |
| A resolution with `directory` or a `link:` version | No record. A `link:` edge leads to the importer it names |
| A resolution with `tarball` | `resolved` takes the tarball URL |
| A resolution with `repo` and `commit` | `resolved` reads `git+{repo}#{commit}` |
| A resolution with `integrity` only | `resolved` stays null. Registry identity skips it, as the lockfile names no registry |
| pnpm direct flag | A name in any importer's `dependencies`, `devDependencies`, or `optionalDependencies` |
| pnpm dev flag | True when importer `devDependencies` reach the package and importer `dependencies` and `optionalDependencies` do not |
| `yarn.lock` with `__metadata` version 4 to 10 | The Berry reader reads it |
| Any other `__metadata` version | Unread: `Yarn lockfile version {v} is not supported` |
| A Berry key | Splits at `, ` into descriptors. A dependency value with no protocol gains `npm:` |
| A Berry `workspace:`, `link:`, `portal:`, or `file:` resolution | No record. Its edges still count for reach |
| A Berry `patch:` resolution | No record. An edge leads to the inner descriptor, which holds the record. A direct patch range makes that record direct |
| A Berry `npm:` resolution | A record with `resolved` set to the resolution text and no integrity |
| A Berry resolution of any other protocol | A record with `resolved` set to the resolution text |
| A Berry record | `integrity-missing` gives a 0-point info finding. Registry identity skips it with an info finding |
| A Berry root range from `package.json` | Matches the key with or without `npm:` |
| Berry dev and direct flags | The Yarn 1 rules from ADR-0027, including the workspace note |

- pnpm depth reads 1 for a direct package and 2 for the rest.
- Every unread reason holds the line number or version, never file text.

## Component Paths
- src/scanner/
- docs/
- README.md
- package.json
- product.yml

## Scope
- In: the YAML subset reader, `pnpm-lock.yaml` versions 5.x, 6.x, and 9.x, Yarn 2+ `yarn.lock`, and the Yarn 2+ hash finding.
- Out: YAML outside the subset, registry names from `.npmrc` or `.yarnrc.yml`, and Bun lockfiles.
- Deferred: Yarn workspace manifests (backlog 0000053).

## Assumptions
- pnpm and Yarn write no YAML outside the subset. Impact if wrong: the lockfile reads as unread with a line number, and the run exits 4.

## Risks
- A real lockfile uses a YAML form outside the subset. Likelihood low, impact medium. Tests read four real pnpm files and one Berry file. A failure fails closed.
- A pnpm or Yarn 2+ package skips registry identity, as the lockfile names no registry. Likelihood high, impact medium. The skip gives an info finding, and OSV and the other checks still run.
- The env document adds pnpm's own platform packages. Likelihood high, impact low. They read dev.
- A pnpm peer suffix with an unexpected form hides an edge. Likelihood low, impact low. An unknown edge drops, so dev flags lean runtime.

## Dependencies
- Upstream: GitHub REST API, plus every source the checks already use.
- Downstream: none.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-068 - yaml-subset | ravintio-implement | Line reader, flow parser, and refusals |
| REQ-069 - pnpm-lock | ravintio-implement | Three key forms, importers, and reach |
| REQ-070 - yarn-berry | ravintio-implement | Descriptor keys, protocols, and the shared graph step |
| REQ-071 - berry-hash | ravintio-implement | Unhashed source and check reasons |

## Repo Instructions
None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 13 Dec 2026 @ 02:44 PM UTC
