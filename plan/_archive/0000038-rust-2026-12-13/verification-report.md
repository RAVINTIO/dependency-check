---
title: "Verification Report - 0000038-rust"
summary: "Acceptance criteria checked by scanning real Cargo lockfiles."
---
# Verification Report - 0000038-rust

## Setup

The agent copied the `BurntSushi/ripgrep` `Cargo.lock` into a scratch folder. It also wrote a lockfile with an old `smallvec` crate and one with `version = 5`. It ran `dependency-check scan --path {dir}` with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| AC-1 records | CLI run | verified | ripgrep: 54 crate records from 64 packages, as the 10 members give none |
| AC-2 flags and hashes | CLI run | verified | 27 direct crates, and no hash finding |
| AC-3 Rust checks | CLI run | verified | `smallvec` 0.6.9 blocked on a critical crates.io advisory. The SBOM lists `pkg:cargo` URLs |
| NFR-086 fail closed | CLI run | verified | Exit 4 with `Cargo.lock version 5 is not supported` |
| NFR-085 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.
