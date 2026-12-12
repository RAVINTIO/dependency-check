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

### Hunt findings: report writer

Each finding has a probe in the scratchpad folder `hunt4-report`.

- R-1: `writeAtomic` writes to a fixed `.tmp` name and follows a symlink there. A planted link makes the scanner overwrite another file.
- R-2: `escapeMarkdown` leaves link, image, and emphasis syntax, and control characters. A lockfile name can load a remote image or run terminal escapes.
- R-3: the file name comes from the millisecond timestamp alone. A second write in that millisecond replaces the first report.
- R-4: a failed Markdown write leaves the new JSON file and an orphan temp file.
- R-5: reports use the default file mode, 644 under umask 022 (backlog 0000015).

### Hunt findings: CLI and scan driver

Each finding has a probe in the scratchpad folder `hunt4-cli`.

- C-1: a closed stdout, as with `| head -1`, gives an EPIPE crash with exit 1. A CI gate reads a clean scan as a block.
- C-2: `--path` to a missing folder exits 0 with a skip line. A typo in a CI path passes the gate.
- C-3: `--path ''` scans the current folder.
- C-4: the CLI checks `--out` only after the whole scan. A repeated `--out` keeps the last value, but a repeated `--warn-threshold` fails.
- C-5: the scan never reads `npm-shrinkwrap.json`, which npm prefers over `package-lock.json`.

### Edge cases that already work

- CLI: unknown flags, values that look like flags, `--` handling, threshold forms, token checks, rate limit exit codes, and odd lockfile file types.
- Report: pipe, backtick, and backslash escapes, line breaks in names, empty scans, skipped repo counts, extra fields, and an `--out` that is a file.
