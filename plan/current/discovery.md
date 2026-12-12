---
title: "Discovery - 0000027-bug-hunt-round-4"
summary: "Raw discovery-pass findings: the round 4 hunt over scan reports and the CLI."
---
# Discovery - 0000027-bug-hunt-round-4

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000026-bug-hunt-round-3-2026-12-12` |
| Git pre-flight | `feat/0000027-bug-hunt-round-4 starts at origin/main (PR #6) plus its merge record` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.3.3`.
- Prior features: `0000026-bug-hunt-round-3` (2026-12-12) shipped the last row as PR #6.
- Constraining ADRs: ADR-0002, ADR-0004 to ADR-0012.
- Baseline: clean-clone `npm test`, 528 passed, 0 failed.
- Backlog: open entries 0000013, 0000015. Decide each one.

### Hunt findings: score rules

Each finding has a probe in the scratchpad folder `hunt3-score`.

- S-1: `decide` checks no finding points. Negative points lower the score, NaN writes `"score": null`, and string points join as text.
- S-2: `runScan` checks no warn threshold. Null makes every package warn, and NaN makes every package allow.
- S-3: a check that throws, or returns null, stops the whole scan with exit 2. A string return spreads into characters.
- S-4: git, `file:`, and bundled packages never carry integrity, so each one always warns. Any truthy value passes the check. No doc names the rule.
- S-5: KEV plus the EPSS bonus gives a finding worth 110 points. ADR-0004 says 0 to 100.
- S-6: a repeated `--warn-threshold` keeps the last value with no error. A value of `-5` gives a confusing parser error.

### Hunt findings: advisory rules

Each finding has a probe in the scratchpad folder `hunt3-adv`.

- A-1: the check never trims the severity label. `" CRITICAL"` gives warn 20, not block 60.
- A-2: OSV serves a withdrawn record with HTTP 200, and the check scores it in full.
- A-3: `lowestFix` ignores `introduced`. With overlapping ranges, it names a fix that leaves the version vulnerable.
- A-4: semver drops a 4th core part, loses precision past 2^53, and reads a leading `=` as 0.
- A-5: the EPSS text rounds up within 1e-16 of a step.

### Edge cases that already work

- Score: the cap, the threshold edge, any block deciding block, info points, duplicate findings, summary counts, and the CLI threshold checks.
- Advisory: label case, CVSS-only records, EPSS steps, KEV on LOW, malware with KEV, summed advisories, and semver prerelease order.
