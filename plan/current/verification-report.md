---
title: "Verification Report - 0000076-crates-gems-reputation"
summary: "Acceptance criteria checked by local CLI scans against live crates.io and RubyGems."
---
# Verification Report - 0000076-crates-gems-reputation

## Setup

The agent wrote a scratch Rust project and a scratch Ruby project. Each lockfile held one real hash, read live from its registry, and one forged hash. The scans ran the CLI against live services with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-137 AC-1 registry hash | CLI scan | verified | `ryu` 1.0.18 blocked "lockfile sha256 hash differs from crates.io". `rake` 13.1.0 blocked "lockfile sha256 hash differs from RubyGems". `itoa` and `rack` with real hashes gave no identity finding |
| REQ-137 AC-2 crate reputation | Test | verified | A crate created 60 days before the scan with a 7-day spike warned. An old crate made one read only. Both live crates are years old, so they gave no reputation finding |
| REQ-137 AC-3 failed read | Test | verified | A failed index read gave an `info` finding. A crate from another registry gave an `info` finding and no request |
| NFR-157 young only | Test | verified | The old crate got no downloads or dependents read |
| NFR-158 stability | Test | verified | The full suite passed in a clean clone, 1527 passed and 0 failed |

Not verifiable: none.
