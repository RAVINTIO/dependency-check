---
title: "Discovery - 0000008-release-behaviour"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000008-release-behaviour

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000007-maintenance-health-2026-12-13` |
| Git pre-flight | `feat/0000008-release-behaviour starts at origin/main (PR #13) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.8.0`. `docs/about.md` does not exist.
- Prior features (`plan/_archive/`):
  - 0000001 to 0000003: repo discovery, lockfile parsing, scoring, reports, and the `known-vulnerability` check.
  - 0000024 to 0000028: 5 bug-hunt rounds that hardened every module.
  - 0000004 to 0000007 and 0000033: the `registry-identity`, `name-traps`, `build-provenance`, `source-diff`, and `maintenance-health` checks.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0004 (check plug-ins), ADR-0015 (registry identity), ADR-0019 (weak signs never warn alone).
- Component map: one component, `scanner`, owns the scan report files.
- Baseline: clean-clone `npm test`, 951 passed, 0 failed.
- Backlog: open entries 0000013, 0000030, 0000031, 0000032. None touches release history, so each stays open.
- The npm packument already holds every input. The feature needs no host beyond `registry.npmjs.org`.
  - Each version manifest carries `scripts`, `_npmUser.name`, `dist.unpackedSize`, and `dependencies`.
  - The `time` map gives each version's publish date.
- The registry slim cache keeps none of those fields today.
- `src/scanner/lib/semver.mjs` exports `compareVersions`, which orders prereleases before releases.
- A sample of 594 release pairs, the last 20 stable releases of 30 popular packages:
  - An install script appeared where the previous release had none in 0 pairs.
  - An install script changed in 4 pairs, all sharp and bcrypt build changes.
  - A publisher released for the first time in 17 pairs. 8 were the move to GitHub Actions trusted publishing.
  - A patch release added a dependency in 7 pairs, among them axios, sharp, and @babel/core.
  - Unpacked size grew over 5 times and by over 1 MB in 1 pair, a bcrypt release that shipped prebuilt binaries.
  - A first-time publisher and a patch dependency together appeared once, in sharp, with GitHub Actions as the publisher.
- The registry keeps no unpublished malicious version, so no sample shows an attack. Public reports name the patterns:
  - ua-parser-js 0.7.29 and coa 2.0.3 added a `preinstall` script.
  - event-stream 3.3.6 came from a first-time publisher and added `flatmap-stream` in a patch release.
