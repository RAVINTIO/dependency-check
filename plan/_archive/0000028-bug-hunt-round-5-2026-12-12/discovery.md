---
title: "Discovery - 0000028-bug-hunt-round-5"
summary: "Raw discovery-pass findings: the round 5 whole-system hunt."
---
# Discovery - 0000028-bug-hunt-round-5

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000027-bug-hunt-round-4-2026-12-12` |
| Git pre-flight | `feat/0000028-bug-hunt-round-5 starts at origin/main (PR #7) plus its merge record` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.3.4`.
- Prior features: `0000027-bug-hunt-round-4` (2026-12-12) shipped the last row as PR #7.
- Constraining ADRs: ADR-0002, ADR-0004 to ADR-0013.
- Baseline: clean-clone `npm test`, 569 passed, 0 failed.
- Backlog: open entries 0000013, 0000030. Decide each one.

### Hunt findings: end-to-end flows

Each finding has a probe in the scratchpad folder `hunt5-e2e`.

- E-1 (high): a rate limit after the first repo drops the whole report. A block found earlier never reaches CI, which sees exit 3.
- E-2 (medium): one withdrawn advisory makes every package in its repo warn. The same package gets other decisions in other repos.
- E-3 (medium): one EPSS failure drops cached scores too. A decision then depends on repo order.
- E-4 (low): a lockfile entry with no `version` drops out with no finding.
- E-5 (low): the parser never checks `entry.name`. An empty or odd name reaches the JSON report, and a forged name can redirect the OSV lookup.
- E-6 (low): an `info` advisory with a high EPSS weight can make a package warn while its severity reads `info`.
- E-7 (low): a scan that skips every repo exits 0. The usage doc says so.
- E-8 (suspected, low): a dependency of a workspace is never `direct`.

### Hunt findings: docs against behaviour

Each finding has a probe in the scratchpad folder `hunt5-docs`.

- D-1 (medium): the parser checks no name or version form. The OSV key `name@version` can then clash, so one package goes unchecked.
- D-2 (low): a local lockfile that fails to open with a code such as `ELOOP` stops the scan with exit 2. The usage doc says the scan skips the repo.
- D-3 (low): the Markdown report passes some bidi, invisible, and tag characters. It shows U+2028 as `?`, while ADR-0013 says a line break becomes a space.
- D-4 (low): the OSV client fetches a 404 record again for each repo. ADR-0005 says once per run.
- D-5 (low): the data contract says schema version 1.0.0, while its own table and `component.yml` say 1.2.0.
- D-6 (low): `README.md` holds only a placeholder.
- D-7 (low): ADR-0011 names 2 rate limit forms, and the code also reads a 403 with `x-ratelimit-remaining: 0`.

### Edge cases that already work

- End to end: scoped names, `npm:` aliases, nested duplicates, link and workspace entries, and OSV batches of 1000 work.
- The cross-repo cache, the threshold edge, and the block, auth, and list rate limit exit codes work.
- Performance: 20,000 packages scan in 1.35 seconds with 222 MB of memory, and the time grows linearly.
