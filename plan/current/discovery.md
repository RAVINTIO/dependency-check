---
title: "Discovery - 0000010-reputation"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000010-reputation

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000009-capability-diff-2026-12-13` |
| Git pre-flight | `feat/0000010-reputation starts at origin/main (PR #15) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.10.0`. `docs/about.md` does not exist.
- Prior features (`plan/_archive/`):
  - 0000001 to 0000003: repo discovery, lockfile parsing, scoring, reports, and the `known-vulnerability` check.
  - 0000024 to 0000028: 5 bug-hunt rounds that hardened every module.
  - 0000004 to 0000009 and 0000033: the registry, name, provenance, source, maintenance, release, and capability checks.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0016 (private names stay off the public registry), ADR-0019 (weak signs never warn alone), ADR-0020 (365-day window).
- Component map: one component, `scanner`, owns the scan report files.
- Baseline: clean-clone `npm test`, 1023 passed, 0 failed.
- Backlog: open entries 0000013, 0000030, 0000031, 0000032. None touches reputation, so each stays open for a later row.
- The npm downloads API at `api.npmjs.org` is not reachable from this session. The session proxy refuses the host.
- The registry search endpoint `GET /-/v1/search?text={name}` on `registry.npmjs.org` returns weekly and monthly downloads and a dependents count.
  - A sample of 40 lockfile names found 39 at rank 1. The miss, `inflight`, carries a deprecation, and search hides it.
  - The endpoint gives no daily series, so a spike reads as the weekly share of the monthly count.
- deps.dev `v3alpha` gives dependents per version, but no downloads. The search endpoint covers both in one call.
- The 553-version probe lockfile holds 505 package names. 11 first appeared in the last 730 days, and 1 in the last 365 days.
  - Each of the 11 has a weekly share of 0.23 to 0.25 of its monthly downloads.
  - Each of the 11 has at least 1 dependent, even platform binary packages.
- The registry slim cache keeps each packument's `time` map, so the package creation date costs no request.
- The registry identity check already warns on a package under 30 days old.
