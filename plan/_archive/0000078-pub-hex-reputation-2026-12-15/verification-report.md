---
title: "Verification Report - 0000078-pub-hex-reputation"
summary: "Acceptance criteria checked by local CLI scans against live pub.dev and hex.pm."
---
# Verification Report - 0000078-pub-hex-reputation

## Setup

The agent wrote a scratch Dart project and a scratch Elixir project. Each lockfile held one real hash and one forged hash. The scans ran the CLI against live services with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-139 AC-1 registry identity | CLI scan | verified | `path` 1.9.1 blocked "lockfile sha256 hash differs from pub.dev". `decimal` 2.3.0 blocked "lockfile sha256 hash differs from hex.pm". `http` and `jason` with real hashes gave no identity finding |
| REQ-139 AC-2 Hex reputation | Test | verified | A package created 60 days before the scan with 50,000 weekly downloads and no dependents warned. Both live packages are years old, so they gave no reputation finding |
| REQ-139 AC-3 failed read | Test | verified | A failed pub.dev read gave an `info` finding. A private Hex record gave an `info` finding and no request |
| NFR-161 young only | Test | verified | The old package got no dependents read |
| NFR-162 stability | Test | verified | The full suite passed in a clean clone, 1533 passed and 0 failed |

Not verifiable: none.
