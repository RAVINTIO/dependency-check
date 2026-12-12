---
title: "ADR 0013: Report and CLI rules from bug hunt round 4"
summary: "Bug hunt round 4 rules for report file safety, Markdown escapes, pipe errors, and path checks."
status: "proposed"
component: "scanner"
version: "0.3.4"
---
# ADR-0013 - Report and CLI rules from bug hunt round 4

**Feature:** 0000027-bug-hunt-round-4
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-12T10:30:25Z

## Context

Bug hunt round 4 found that `writeReport` writes through a fixed temporary name and follows a link there. Reports use the default file mode, and a second report in the same millisecond replaces the first. A failed write leaves half a report.

The Markdown report leaves link syntax and control characters in package names. A closed stdout pipe makes the CLI exit 1, the block code. A missing `--path` folder exits 0.

## Decision

- `writeReport` opens each temporary file with a random name, exclusive create, and mode 0600.
- It links each temporary file to its report name, so it never replaces a file. On a clash, it moves the pair to the next stem suffix, from `-1` to `-99`.
- If a write fails, it removes every file the call made, then raises the first error. A failed cleanup never fails a finished write.
- The Markdown report replaces control, bidi, and zero-width characters with `?`, and a line break with a space.
- It escapes HTML and Markdown link and emphasis characters. It cuts each value at 300 characters and adds `...`.
- The CLI ignores EPIPE on its output streams, so the exit code follows the scan.
- `checkLocalFolder` raises an error for a `--path` that is missing or not a folder. `runScan` and the CLI both call it.
- The CLI refuses a repeated flag and an empty `--path` or `--out`. It checks `--path`, then creates the output folder, before the scan.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Open the report name with exclusive create and write in place | No hard link needed | A reader can see a partial file | The atomic write rule from ADR-0003 stays |
| Fail on a name clash | No suffix search | A fast second run fails | A suffix keeps both reports |
| Exit 2 on EPIPE | Flags the lost output | The report files exist, and the scan result is known | The exit code must follow the scan |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Fixes to the report writer, the CLI, and the local folder check. A missing `--path` folder now exits 2. |

## Consequences

**Positive:**
- Report files stay private, and no scan replaces a file. CI reads the true exit code.

**Negative:**
- A report name can gain a suffix that a script does not expect.

**Risks:**
- A file system without hard links fails every write (A-009).

## Related ADRs

- ADR-0003 - keeps atomic report writes, with a hard link in place of the rename
