---
title: "Discovery - 0000005-name-traps"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000005-name-traps

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000004-registry-identity-2026-12-12` |
| Git pre-flight | `feat/0000005-name-traps starts at origin/main (PR #9) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.4.0`. `docs/about.md` does not exist.
- Prior features (`plan/_archive/`):
  - 0000001 to 0000003: repo discovery, lockfile parsing, scoring, reports, and the `known-vulnerability` check with EPSS and KEV weight.
  - 0000024 to 0000028: 5 bug-hunt rounds that hardened every module.
  - 0000004: the npm registry client and the `registry-identity` check.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0004 (check plug-ins), ADR-0011 (run-wide feed failure), ADR-0015 (registry identity and the private-name rule).
- Component map: one component, `scanner`, owns the scan report files.
- Baseline: clean-clone `npm test`, 676 passed, 0 failed.
- Backlog: open entries 0000013, 0000030, 0000031, 0000032. Decide each one.
- Popular names: `wooorm/npm-high-impact` on GitHub lists 23,003 npm packages by impact in `lib/top.js`, 556 KB, MIT licence. `raw.githubusercontent.com` serves it.
- The registry search API answers on `registry.npmjs.org`, but it has no global sort by downloads.
- The proxy refuses `api.npmjs.org` and `replicate.npmjs.com`.
- ADR-0015 sends no request for an entry on another host. A dependency confusion check needs that name on the public registry.
- The CLI parses flags with `node:util` `parseArgs` in strict mode.
