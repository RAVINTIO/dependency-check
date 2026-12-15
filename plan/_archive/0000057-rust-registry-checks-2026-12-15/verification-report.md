---
title: "Verification Report - 0000057-rust-registry-checks"
summary: "Acceptance criteria checked by a local CLI scan against the live deps.dev and OSV APIs."
---
# Verification Report - 0000057-rust-registry-checks

## Setup

The agent wrote a scratch repo with a `Cargo.lock` of three crates. The scan ran the CLI with `--no-source-diff` against the live `api.deps.dev` and `api.osv.dev`, with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-122 AC-1 licence | CLI scan | verified | `serde` 1.0.190 (`Apache-2.0 OR MIT`) gave no licence finding. `ring` 0.16.20 warned as outside the lists |
| REQ-122 AC-2 yanked | CLI scan | verified | `serde_derive` 1.0.31, yanked on crates.io, gave `maintenance-health: version deprecated on its registry` |
| REQ-122 AC-3 failed read | Test | verified | A failed fetch gave no licence finding and one maintenance info finding |
| NFR-129 reads | Test | verified | Each crate version made one deps.dev call |
| NFR-130 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a live failed deps.dev read, as the agent cannot make `api.deps.dev` fail on demand. The test covers it.
