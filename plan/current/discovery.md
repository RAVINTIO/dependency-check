---
title: "Discovery - 0000035-npm-lockfile-forms"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000035-npm-lockfile-forms

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000034-ecosystem-adapters-2026-12-13` |
| Git pre-flight | `claude/festive-pasteur-kpkwfl starts at origin/main (PR #20) plus the merge-record and run-start commits` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.14.0`. `docs/about.md` does not exist.
- Prior features: 19 shipped rows. Row 0000034 added the adapter seam and the lockfile search in PR #20.
- Constraining ADRs:
  - ADR-0002: zero dependencies
  - ADR-0014: a transient lockfile open error fails the scan
  - ADR-0026: one adapter per ecosystem, every lockfile scanned, exit 4 for an unread lockfile
- Component map: one component, `scanner`, owns the scan report and SBOM files.
- Baseline: clean-clone `npm test`, 1226 passed, 0 failed.
- Backlog: 0000013 (npm 6 lockfiles) and 0000030 (shrinkwrap) serve this row. P0 pulled both in.
- The roadmap row named four forms. Two of them, `pnpm-lock.yaml` and Yarn 2+ `yarn.lock`, are YAML. The scanner has no YAML reader, and ADR-0002 bars a library. P0 moved them to row 0000052.

### Lockfile forms

- `npm-shrinkwrap.json` uses the `package-lock.json` format, versions 1 to 3. npm installs from it in place of `package-lock.json`.
- An npm 6 lockfile has `lockfileVersion` 1 and no `packages` object. It nests `dependencies` maps with `version`, `resolved`, `integrity`, `dev`, `optional`, `bundled`, and `requires`.
  - The npm 6.14.18 lockfile of `npm/cli` holds 713 top-level entries, and every version is a plain version.
  - It lists hoisted packages at the top level, so it can't tell a direct dependency from a hoisted one. `package.json` can.
- A classic Yarn lockfile starts with `# yarn lockfile v1`. Each entry key lists one or more specifiers, and the body holds `version`, `resolved`, `integrity`, `dependencies`, and `optionalDependencies`.
  - The `yarnpkg/yarn` lockfile holds 1062 entries. The `facebook/react` lockfile holds 2048.
  - Old entries carry a `sha1-` integrity, or a sha1 only in the `resolved` fragment.
  - An alias keys as `alias@npm:real@range`. Folder entries key as `name@link:path` or `name@file:path`, with version `0.0.0`.
  - Yarn records no dev flag and no direct flag. Both come from `package.json` and the dependency graph.
  - The React root `package.json` declares `workspaces` and no runtime dependencies. Its workspace manifests declare the rest.
- A Yarn 2+ lockfile starts with a `__metadata:` block. Its `checksum` hashes Yarn's zip, not the npm tarball.
- `registry.yarnpkg.com` is already a registry host in `registry-identity`.
- `raw.githubusercontent.com` serves public repo files through the session proxy. The GitHub API still refuses repo reads.
