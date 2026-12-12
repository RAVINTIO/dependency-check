---
title: "Verification Report - 0000027-bug-hunt-round-4"
summary: "Each acceptance criterion checked by running the CLI and the report writer on a local folder with crafted input."
---
# Verification Report - 0000027-bug-hunt-round-4

## What ran

- A shell script ran the real CLI with `scan --path` on a lockfile with a crafted package name and version. The scan reached live OSV, EPSS, and KEV.
- Each CLI run had no GitHub token in its environment.
- A probe script called `main` with a fake token and a fetch that counts calls. It also called `writeReport` with clashing names, a failing link, and links planted at the old temporary names.
- All files went to a scratch folder, and no repo file changed.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-019 AC-1 private and safe files | `writeReport` with links at the old temporary names, and the CLI | verified | The link target still read `keep`. Each report file had mode 600 and was no link. No temporary file stayed. |
| REQ-019 AC-2 no replaced report | `writeReport` twice with one time, then with a failing Markdown link | verified | The second pair got the `-1` stem. The failed write raised `ENOSPC` and left 0 files. |
| REQ-019 AC-3 escaped Markdown | CLI on the crafted lockfile | verified | The row read `!\[x\](http://evil.example/p.png)` and `1.0.0?\[31m?`, with no control character. |
| REQ-020 AC-1 closed pipe | CLI piped into `head -c0` | verified | Exit 0, with no `EPIPE` or `Unhandled` text on stderr. |
| REQ-020 AC-2 bad paths | CLI with a missing folder, `--path ''`, and `--out ''` | verified | Each exited 2. The messages named `--path folder not found`, `--path needs a value.`, and `--out needs a value.`. The missing folder left no `--out` folder. |
| REQ-020 AC-3 early checks | `main` with a counting fetch, and the CLI | verified | `--out` on a file and a repeated `--out` each exited 2 with 0 fetch calls. |
| NFR-021 private files | Same runs as REQ-019 AC-1 and AC-2 | verified | Mode 600, and 0 replaced files. |
| NFR-022 true exit codes | Same runs as REQ-020 AC-1 to AC-3 | verified | 0 wrong exit codes. |
