---
title: "Verification Report - 0000025-bug-hunt-round-2"
summary: "Each acceptance criterion checked by running the scan against a local HTTP server that plays GitHub, OSV, EPSS, and KEV."
---
# Verification Report - 0000025-bug-hunt-round-2

## What ran

- A probe script started a local HTTP server on a random port. It played GitHub, OSV, EPSS, and KEV, with a mode per case.
- The script called `runScan` with real `fetch` and real sockets, pointed at that server. It stopped the server at the end.
- The CLI ran once with a `GITHUB_TOKEN` that held a newline and a trailing space.
- No real GitHub token was used.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-014 AC-1 secondary rate limit | `runScan` with a 429 list and a 403 lockfile with `retry-after` | verified | Both raised `RateLimitError`. The 429 gave a reset 60 seconds ahead. |
| REQ-014 AC-2 bounded and checked list | `runScan` with an endless list and odd records | verified | The endless list ended after 2 requests with 100 repos. Odd records dropped out, and `archived` read `false`, `true`, `false`. A null branch fetched with no `ref`. |
| REQ-014 AC-3 token safety | CLI run | verified | Exit 2 with `GITHUB_TOKEN holds whitespace or a control character.` stderr held no part of the token. |
| REQ-015 AC-1 odd ids and bodies | `runScan` with an id of `..` | verified | The `..` id sent no record request. Odd bodies rest on tests at `src/scanner/test/osv.test.mjs:460`. |
| REQ-015 AC-2 withdrawn record | `runScan` with one 404 record and one CRITICAL record | verified | The package got `block` from the CRITICAL record. With every record at 404, it got `warn` with `every advisory record answered 404 (2 ids)`. |
| REQ-015 AC-3 limiter and paging guards | Test | unverified (docs only) | No server answer reaches a bad limit. Tests at `src/scanner/test/limit.test.mjs:55` and `src/scanner/test/osv.test.mjs:460`. |
| REQ-016 AC-1 one attempt per run | `runScan` over 3 repos with both feeds at 500 | verified | EPSS got 1 request and KEV got 1. Each repo's package got 1 info finding. |
| REQ-016 AC-2 strict scores | EPSS client against the server | verified | A row with score `0x1` gave an empty result. |
| REQ-016 AC-3 timeout text | `runScan` with a stalled KEV body | verified | After 30 seconds, the info finding read `KEV body read failed: TimeoutError`. |
| NFR-016 bounded reads | Test | unverified (docs only) | A 50 MB body is slow to serve here. Tests at `src/scanner/test/body.test.mjs:32`. |
| NFR-017 token kept out | CLI run | verified | Same run as REQ-014 AC-3. |
| NFR-018 one attempt per dead feed | `runScan` | verified | Same run as REQ-016 AC-1. |
