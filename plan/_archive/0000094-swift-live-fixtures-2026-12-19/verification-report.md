---
title: "Verification Report - 0000094-swift-live-fixtures"
summary: "Each acceptance criterion checked by running the Swift client against live GitHub and deps.dev."
---
# Verification Report - 0000094-swift-live-fixtures

## Setup

The agent ran `createSwiftStatsClient` with no options against the live services, with this code and with the code at `origin/main`. It also ran `dependency-check scan --path` on a `Package.resolved` that pins `swift-nio`. Nothing needed teardown.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-155 AC-1: fallback | Live client run, GitHub answering 403 | verified | New code gave stars 8566, forks 842, and a time of 2018-02-28. The `origin/main` code rejected with `status 403`. Fallback at `src/scanner/lib/registry-data.mjs:545` |
| REQ-155 AC-2: no fallback | Unit run with counted requests | verified | A GitHub answer and a 404 each sent 1 request. With deps.dev empty, the GitHub error stood (`registry-data.mjs:571`). deps.dev got no token |
| REQ-155 AC-3: live replay | Live `record-swift.mjs`, then the offline replay test | verified | The recorder wrote 3 repos at 2026-12-19T12:30:54Z. The replay gave each repo its recorded stars, forks, and age, with no no-stars finding |

The CLI scan exited 0 and gave no reputation finding, as `swift-nio` is older than the young window.
