---
title: "Verification Report - 0000088-live-fixture-verification"
summary: "Acceptance criteria checked by a live recorder run, a failure run, and the offline replay test."
---
# Verification Report - 0000088-live-fixture-verification

## Setup

The agent ran the recorder against live `api.deps.dev` with no token. It also called the recorder with a module that does not exist, and compared the fixture hash before and after.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-150 AC-1 recorder | Live run | verified | The recorder read 6 live URLs and wrote a 4583-byte fixture at `2026-12-18T02:45:56.625Z`. Cobra had 813 live versions, uuid 164, and testify 1034. The fixture keeps the earliest and latest 3 of each |
| REQ-150 AC-1 failure path | Live run | verified | A missing module answered 404, the recorder threw, and the fixture hash stayed the same |
| REQ-150 AC-2 replay | Offline test | verified | The Go client gave each first publish time: 2013-09-29, 2011-08-08, and 2012-10-16. Inside the young window it read 45015, 6166, and 26267 stars and gave no no-stars finding |
| REQ-150 AC-3 Swift | Live read | closed with a reason | `api.github.com` answered 403 for `apple/swift-argument-parser`. `add_repo` gave git reads only. ADR-0084 records the reason |
| NFR-182 offline suite | Test | verified | The replay fetch throws on any URL the fixture lacks, and the suite passed |
| NFR-183 small fixtures | Test | verified | Each version holds `versionKey` and `publishedAt`, and each project holds `starsCount` and `forksCount` |

Clean-clone suite: 1580 passed, 0 failed.

Not verifiable: a live Swift reputation read, for the reason in AC-3.
