---
title: "Verification Report - 0000096-security-hardening"
summary: "Each acceptance criterion checked by running the scanner against hostile input."
---
# Verification Report - 0000096-security-hardening

## Setup

The agent ran the CLI on a scratch root with a symlinked lockfile. It timed the sbt parser at `origin/main` and at this commit. Unit runs covered the rest. The scratch folder needed no teardown.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-156 AC-1: linear sbt parse | Timed run | verified | 596 ms for 40k characters on `origin/main`. 1 ms for 400k characters now |
| REQ-156 AC-2: no symlink reads | CLI scan | verified | Exit 4 with "package-lock.json is a symbolic link". No output held the outside content |
| REQ-156 AC-3: null-prototype yarn fields | Unit run | verified | `Object.getPrototypeOf(fields)` is null in `url-encoding.test.mjs` |
| REQ-157 AC-1: encoded URL parts | Unit run with recorded URLs | verified | Exact URLs for names with `/`, `?`, `#`, and `..` |
| REQ-157 AC-2: redirects and log | Unit run | verified | A same-origin 301 followed, a cross-origin 302 refused with 1 request. A log line came out `[redacted]` |
| REQ-157 AC-3: cache cap | Unit run | verified | An over-cap body came back whole, stored nothing, and fetched again |
