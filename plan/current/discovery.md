---
title: "Discovery - 0000024-bug-hunt-round-1"
summary: "Raw discovery-pass findings: the round 1 hunt over parsers and input shapes."
---
# Discovery - 0000024-bug-hunt-round-1

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/0000003-exploit-priority-2026-12-12/ exists and src/scanner/ holds code` |
| Git pre-flight | `branch claude/festive-pasteur-kpkwfl reset to origin/main 7ab0c8a after PR #3 merged` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.3.0`.
- Prior features: 0000001-scan-skeleton, 0000002-known-vulnerabilities, 0000003-exploit-priority.
- Constraining ADRs: ADR-0002, ADR-0004 to ADR-0009.
- Baseline: clean-clone `npm test`, 212 passed, 0 failed.
- Backlog: 0000017 (lockfile body cap) serves this round. 0000013 and 0000015 do not.

### Hunt findings: lockfile parser and file reads

Each finding has a probe in the scratchpad folder `hunt1a`.

- `name` and `version` pass through without a type check, so objects and numbers reach the report and OSV.
- Error reasons echo raw lockfile values with no length cap and with terminal control characters.
- `scan.mjs` reads a local lockfile whole before the size check. A 600 MB file ends the scan with `RangeError`.
- A directory at `package-lock.json` ends the scan with `EISDIR`, and a FIFO hangs it.
- The same name and version at two paths gives two report entries. The data contract says one entry per package version.
- A UTF-8 BOM fails as invalid JSON. npm strips it.
- `packages/foo/node_modules/a` counts as direct when the root lists `a`.
- `node_modules/` matches as a substring, so `my_node_modules/a` and `node_modules/a/` parse.
- `lockfileVersion` 2.5, 99, and Infinity pass. A top-level array and a `packages` array give misleading results.

### Hunt findings: versions and advisory records

Each finding has a probe in the scratchpad folder `hunt1b`.

- The EPSS text shows 0.28 for 0.29, 0.56 for 0.57, and 0.57 for 0.58, from float error.
- `isMalicious` reads a string `cwe_ids` as a substring match, so `CWE-5060` counts as malware.
- A non-list `cwe_ids` object makes `run` throw, which ends the whole scan.
- A null `affected` entry or a null event crashes `lowestFix`.
- `advisory.kev` is null when the repo has no CVE, although KEV did not fail.
- A numeric `fixed` value comes back as a number.
- `0.0.3` to `0.0.4` does not count as breaking, while npm's caret range treats it as breaking.
