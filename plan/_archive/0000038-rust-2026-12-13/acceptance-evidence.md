---
title: "Acceptance Evidence - 0000038-rust"
summary: "Checks, security findings, and execution evidence for the Rust row."
---
# Acceptance Evidence - 0000038-rust

## Checks

- Clean-clone `npm test`: 1345 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-078 | `cargo-lock.test.mjs` REQ-078 cases |
| REQ-079 | `cargo-lock.test.mjs` REQ-079 cases |

## Security

No critical or high finding. Overall risk: low.

## Execution

- ripgrep: 54 crates, 27 direct, no hash finding, and 1 crate with an advisory.
- `smallvec` 0.6.9 blocked on a critical advisory.
- `version = 5`: exit 4.
- Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.

## Docs edit pass

10 docs changed with over 30 added lines. A subagent ran the pass in 1 cycle with 2 edits. `prose-check` exit 0.
