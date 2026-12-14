---
title: "Verification Report - 0000045-dart"
summary: "Acceptance criteria checked by scanning real pub lockfiles."
---
# Verification Report - 0000045-dart

## Setup

The agent copied the `flutter/gallery` `pubspec.lock` into a scratch folder. It also wrote a lockfile that pins `http` 0.12.0, and one with no `packages` map. It ran `dependency-check scan --path {dir}` with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| AC-1 records | CLI run | verified | Gallery: 98 hosted records. The 7 SDK packages gave none |
| AC-2 flags and hashes | CLI run and test | verified | Gallery: 26 direct and 7 dev records, each with a `sha256-` integrity. `pubspec-lock.test.mjs` covers a git package |
| AC-3 Dart checks | CLI run | verified | `http` 0.12.0 warned on GHSA-4rgh-jx4f-qfcq. The SBOM lists `pkg:pub/http@0.12.0` |
| NFR-100 fail closed | CLI run | verified | Exit 4 for a lockfile with no `packages` map |
| NFR-099 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.
