---
title: "Discovery - 0000054-pnpm-11-lockfile"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000054-pnpm-11-lockfile

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/0000052-pnpm-yarn-berry-2026-12-13` and code in `src/scanner/` |
| Git pre-flight | `claude/festive-pasteur-kpkwfl starts at origin/main (PR #22) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `0.16.0`. Prior feature: `0000052-pnpm-yarn-berry` (PR #22).
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0026 (exit 4 for an unread lockfile), ADR-0028 (pnpm rules).
- Baseline: clean-clone `npm test`, 1308 passed, 0 failed.
- Backlog: 0000054 is this row. 0000053 stays open, as it is Yarn only.

### pnpm 11 lockfile

- Sample: the `pnpm/pnpm` repo. The first document is a 9.0 env document. The second holds `lockfileVersion: '13.0'` as one flow node over many lines.
- Top keys: `lockfileVersion`, `settings`, `projects`, and `packages`. No `importers` and no `snapshots`.
- `projects` maps 12 folders to `dependencies`, `devDependencies`, and `optionalDependencies`.
- Project values take several forms:
  - `catalog:` or `catalog:{name}`, 29 times. The version sits in `settings.catalogs.{name or default}.{dep}`, as a string or a `{specifier, version}` map.
  - a plain version, 1 time
  - `npm:real@version`, 1 time
  - `workspace:~`, `runtime:26.15.0`, or `{specifier: workspace:*, version: link:}`, 5 times. None names a registry package.
- `packages` maps 819 `name@version` keys. Each entry holds `integrity`, `dependencies`, and `optionalDependencies` itself. Dependency values are a version or `real@version`.
- One key, `node@runtime:26.15.0`, holds a Node.js binary with a `variations` resolution.
