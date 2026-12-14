---
title: "Verification Report - 0000041-dotnet"
summary: "Acceptance criteria checked by scanning real NuGet lockfiles."
---
# Verification Report - 0000041-dotnet

## Setup

The agent copied the `bitwarden/server` `src/Api` and `src/Core` lockfiles into scratch folders. It also wrote a lockfile with `version` 3. It ran `dependency-check scan --path {dir}` with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| AC-1 records | CLI run | verified | Api: 159 records. Core: 145 records, with its 8 project entries skipped |
| AC-2 flags and hashes | CLI run | verified | Core: 48 direct. Neither scan gave a hash finding |
| AC-3 .NET checks | CLI run | verified | Api: 4 packages with NuGet advisories. The SBOM lists `pkg:nuget` URLs with SHA-512 hashes |
| NFR-092 fail closed | CLI run | verified | Exit 4 with `packages.lock.json version 3 is not supported` |
| NFR-091 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.
