---
title: "Discovery - 0000052-pnpm-yarn-berry"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000052-pnpm-yarn-berry

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000035-npm-lockfile-forms-2026-12-13` |
| Git pre-flight | `claude/festive-pasteur-kpkwfl starts at origin/main (PR #21) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.15.0`. `docs/about.md` does not exist.
- Prior features: `0000035-npm-lockfile-forms` (2026-12-13) shipped the last row.
- Constraining ADRs:
  - ADR-0002: zero dependencies, so no YAML library
  - ADR-0012: an unhashed source gets a 0-point info finding, not a 20-point warn
  - ADR-0026: one adapter per ecosystem, every lockfile scanned, exit 4 for an unread lockfile
  - ADR-0027: the Yarn 1 graph, the root manifest, and the workspace note
- Baseline: clean-clone `npm test`, 1281 passed, 0 failed.
- Backlog: open entry 0000053 (Yarn workspace manifests). This row reads lockfile text only, so 0000053 stays open.

### pnpm lockfiles

- Samples: the `pnpm` and `vite` repos (`lockfileVersion: '9.0'`), Vue 3.3 (`'6.0'`), and Vue 3.2 (`5.4`).
- Every sample uses block maps, flow maps such as `{integrity: sha512-...}`, flow lists such as `[arm64]`, and block lists of scalars.
  - Keys are plain or single-quoted. No sample holds an anchor, a tag, or a block scalar such as `|`.
- Recent pnpm 9 files hold two YAML documents split by `---`.
  - The first is an env lockfile. Its `.` importer holds `configDependencies` and `packageManagerDependencies`, and its packages are `pnpm` and `@pnpm/exe.*`.
  - The second holds `settings`, `overrides`, `importers`, `packages`, and `snapshots`.
- `importers` maps each workspace folder to its `dependencies`, `devDependencies`, and `optionalDependencies`. The lockfile alone gives the direct and dev sets of every workspace.
- Package keys differ by version:
  - 5.x: `/name/1.0.0`, with peers as `_peer@1.0.0`. Importer values sit beside a `specifiers` map.
  - 6.0: `/name@1.0.0`, with peers as `(peer@1.0.0)`. Importer values are `{specifier, version}`.
  - 9.0: `packages` keys `name@1.0.0` hold metadata. `snapshots` keys add the peers and hold the edges.
- A `link:path` version points at another importer. A `{directory: path, type: directory}` resolution marks a local folder.
- `resolution` holds `integrity`, plus `tarball` only for a non-default registry. The lockfile names no registry otherwise.

### Yarn 2+ lockfiles

- Sample: the Yarn Berry repo, `__metadata` version 10, 1926 entries.
- It is YAML with double-quoted keys and values. Two comment lines open it.
- Keys list descriptors such as `"a@npm:^1.0.0, a@npm:^1.2.0"`. Each entry holds `version`, `resolution`, `dependencies`, `checksum`, `languageName`, and `linkType`.
- Resolution protocols: 1867 `npm:`, 49 `workspace:`, 9 `patch:`, and 1 `https:`.
- Dependency values are descriptors without the name, such as `"npm:1.17.9"`. Older Berry files omit the `npm:` prefix.
- `checksum` hashes Yarn's zip archive, not the npm tarball. No entry holds an npm integrity hash.
- Workspace entries list their dependencies, but runtime and dev merge into one map. Dev flags still need `package.json`.
