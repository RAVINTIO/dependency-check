---
title: "Verification Report - 0000077-packagist-nuget-reputation"
summary: "Acceptance criteria checked by local CLI scans against live Packagist and NuGet."
---
# Verification Report - 0000077-packagist-nuget-reputation

## Setup

The agent wrote a scratch PHP project and a scratch .NET project. Each lockfile held one real entry and one forged entry. The scans ran the CLI against live services with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-138 AC-1 registry identity | CLI scan | verified | `psr/container` with a forged dist URL blocked "resolved URL differs from Packagist". `Serilog` with a forged hash blocked "lockfile sha512 hash differs from NuGet". `psr/log` and `Newtonsoft.Json` passed |
| REQ-138 AC-2 Packagist reputation | Test | verified | A package created 60 days before the scan with a download spike warned. Both live packages are years old, so they gave no reputation finding |
| REQ-138 AC-3 failed read | Test | verified | A failed metadata read gave an `info` finding. An entry from another repository gave an `info` finding and no request |
| NFR-159 young only | Test | verified | The old package got no download read |
| NFR-160 stability | Test | verified | The full suite passed in a clean clone, 1530 passed and 0 failed |

Not verifiable: none.
