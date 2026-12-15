---
title: "Verification Report - 0000064-dart-registry-checks"
summary: "Acceptance criteria checked by a local CLI scan against the live pub.dev, deps.dev, and OSV APIs."
---
# Verification Report - 0000064-dart-registry-checks

## Setup

The agent wrote a scratch repo with a `pubspec.lock` of three hosted packages and one git package. The scan ran the CLI against the live `pub.dev`, `api.deps.dev`, and `api.osv.dev`, with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-129 AC-1 licence | CLI scan | verified | `iconsax` 0.0.8 (`gpl-3.0` tag) warned as outside the lists. `sqlite3` (`mit`) gave no licence finding |
| REQ-129 AC-2 discontinued | CLI scan | verified | `pedantic` 1.11.1 gave the discontinued warn and the archived repo warn |
| REQ-129 AC-2 retracted | Test | verified | A retracted version gave the same warn |
| REQ-129 AC-3 failed read | Test | verified | A failed score read gave no licence finding and one maintenance info finding |
| REQ-129 AC-3 git package | CLI scan | verified | The git package `fork` got no licence or maintenance finding |
| NFR-141 reads | Test | verified | Each name made two pub.dev reads |
| NFR-142 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a live failed pub.dev read, as the agent cannot make `pub.dev` fail on demand. The test covers it.
