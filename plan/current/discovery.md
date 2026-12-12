---
title: "Discovery - 0000033-source-diff"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000033-source-diff

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000006-build-provenance-2026-12-12` |
| Git pre-flight | `feat/0000033-source-diff starts at origin/main (PR #11) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.6.0`. `docs/about.md` does not exist.
- Prior features (`plan/_archive/`):
  - 0000001 to 0000003: repo discovery, lockfile parsing, scoring, reports, and the `known-vulnerability` check.
  - 0000024 to 0000028: 5 bug-hunt rounds that hardened every module.
  - 0000004 to 0000006: the `registry-identity`, `name-traps`, and `build-provenance` checks.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0004 (check plug-ins), ADR-0011 (run-wide feed failure), ADR-0015 (registry identity), ADR-0017 (build provenance).
- Component map: one component, `scanner`, owns the scan report files.
- Baseline: clean-clone `npm test`, 812 passed, 0 failed.
- Backlog: open entries 0000013, 0000030, 0000031, 0000032. None touches the source diff, so each stays open.
- Verified provenance names the source repo and commit in the Fulcio certificate extensions.
- The tarball on `registry.npmjs.org` is a gzip tar with each path under `package/`. Node's `zlib` reads it.
- `GET /repos/{owner}/{repo}/git/trees/{sha}?recursive=1` on the GitHub API lists every path at a commit. It reports `truncated` past its size limit.
- This session's proxy refuses third-party repos on `api.github.com` and `codeload.github.com`. A blobless `git fetch` from `github.com` works, so probes use it to build the tree.
- A plain diff flags every built package. `sigstore` 3.0.0 ships `dist/*.js` that the source never holds.
- A prototype flags a missing file only beside source files, or at the root with a script extension. Its results on 7 real attested packages:
  - It flagged 0 files.
  - The packages include 2 monorepos and `webpack` with 708 files.
- The package folder comes from `repository.directory` when set. Otherwise the folder whose files match best wins.
- `sigstore` matches only boilerplate files, so its folder is ambiguous until the candidate `package.json` names get read.
