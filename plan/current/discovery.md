---
title: "Discovery - 0000009-capability-diff"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000009-capability-diff

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000008-release-behaviour-2026-12-13` |
| Git pre-flight | `feat/0000009-capability-diff starts at origin/main (PR #14) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.9.0`. `docs/about.md` does not exist.
- Prior features (`plan/_archive/`):
  - 0000001 to 0000003: repo discovery, lockfile parsing, scoring, reports, and the `known-vulnerability` check.
  - 0000024 to 0000028: 5 bug-hunt rounds that hardened every module.
  - 0000004 to 0000008 and 0000033: the registry, name, provenance, source, maintenance, and release checks.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0018 (tarball reader), ADR-0019 (weak signs never warn alone), ADR-0020 (previous release, 365-day window).
- Component map: one component, `scanner`, owns the scan report files.
- Baseline: clean-clone `npm test`, 984 passed, 0 failed.
- Backlog: open entries 0000013, 0000030, 0000031, 0000032. None touches tarball contents, so each stays open.
- `src/scanner/lib/tarball.mjs` downloads a tarball, checks its sha512, unzips it in memory, and keeps the file list. It keeps no file contents.
- `src/scanner/lib/checks/release-behaviour.mjs` exports `previousRelease`. The registry slim cache keeps each version's sha512 integrity.
- A sampler read the last 5 stable releases of 30 popular packages, 112 release pairs in all.
  - It looked in `.js`, `.cjs`, and `.mjs` files for network, filesystem, child process, and dynamic code use, and for obfuscation.
  - No pair added a capability. No patch release grew its code by over half and 100 KB.
- The same patterns on the latest release of 20 packages found network use in 14 and filesystem use in 12.
  - They found child process use in 6 and dynamic code in 7.
  - Obfuscation matched none, among them bundled code such as webpack and typescript.
- The registry keeps no unpublished malicious version, so no sample shows an attack.
  - Public reports describe obfuscated loaders that add `child_process` and network calls in a patch release.
- Source diff already downloads verified tarballs under the 365-day rule's scope only where provenance exists. A shared tarball client cache avoids a second download.
