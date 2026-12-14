---
title: "Verification Report - 0000044-swift"
summary: "Acceptance criteria checked by scanning real SwiftPM lockfiles."
---
# Verification Report - 0000044-swift

## Setup

The agent copied the `realm/SwiftLint` `Package.resolved` into a scratch folder. It also wrote a lockfile that pins `swift-nio` 2.0.0, and one with `version` 4. It ran `dependency-check scan --path {dir}` with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| AC-1 records | CLI run | verified | SwiftLint: 9 records, each named by its lowercase repo URL |
| AC-2 versions and note | CLI run and test | verified | Tagged pins took their versions. `swift-resolved.test.mjs` covers a branch pin. The lockfile entry notes no direct flags |
| AC-3 Swift checks | CLI run | verified | `swift-nio` 2.0.0 blocked on 5 SwiftURL advisories, exit 1. The SBOM lists `pkg:swift` URLs |
| NFR-098 fail closed | CLI run | verified | Exit 4 with `Package.resolved version 4 is not supported` |
| NFR-097 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.
