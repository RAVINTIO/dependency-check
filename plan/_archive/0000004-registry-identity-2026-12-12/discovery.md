---
title: "Discovery - 0000004-registry-identity"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000004-registry-identity

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000028-bug-hunt-round-5-2026-12-12` |
| Git pre-flight | `feat/0000004-registry-identity starts at origin/main (PR #8) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.3.5`. `docs/about.md` does not exist.
- Prior features (`plan/_archive/`):
  - 0000001 to 0000003: repo discovery, lockfile parsing, scoring, reports, and the `known-vulnerability` check with EPSS and KEV weight.
  - 0000024 to 0000028: 5 bug-hunt rounds that hardened every module.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0004 (check plug-ins), ADR-0011 (run-wide feed failure), ADR-0012 (integrity rules).
- Component map: one component, `scanner`, owns the scan report files.
- Baseline: clean-clone `npm test`, 614 passed, 0 failed.
- Backlog: open entries 0000013, 0000030, 0000031, 0000032. Decide each one.
- Lockfile entries carry `name`, `version`, `integrity`, and `resolved`. An npm alias keeps its real name in `name`.
- Network: `registry.npmjs.org` answers with no credential.
- Registry API: `GET https://registry.npmjs.org/{name}` returns the full packument. A scoped name encodes its slash as `%2f`.
- The packument holds `versions[v].dist.integrity`, `versions[v].dist.shasum`, and a `time` map with `created` and one date per version.
- An unknown name returns 404 with `{"error":"Not found"}`.
- A removed malicious version is absent from `versions`, as for `flatmap-stream` 0.1.1.
- Packument size: `is-number` is 36 KB and `@types/node` is about 11 MB, under the 50 MB body cap.
