---
title: "Discovery - 0000025-bug-hunt-round-2"
summary: "Raw discovery-pass findings: the round 2 hunt over network clients and failure paths."
---
# Discovery - 0000025-bug-hunt-round-2

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000024-bug-hunt-round-1-2026-12-12` |
| Git pre-flight | `claude/festive-pasteur-kpkwfl starts at origin/main (PR #4) plus its merge record` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.3.1`.
- Prior features: `0000024-bug-hunt-round-1` (2026-12-12) shipped the last row.
- Constraining ADRs: ADR-0002, ADR-0004 to ADR-0010.
- Baseline: clean-clone `npm test`, 281 passed, 0 failed.
- Backlog: open entries 0000013, 0000015, 0000029. Decide each one.

### Hunt findings: GitHub client

Each finding has a probe in the scratchpad folder `hunt2-github`.

- G-1: a secondary rate limit, a 403 or 429 with `retry-after`, gives exit 2 on the list. On lockfiles it skips every repo and exits 0.
- G-2: an out-of-range `x-ratelimit-reset` throws `RangeError`, and the scan loses the rate-limit stop.
- G-3: an empty `x-ratelimit-reset` gives a reset time in 1970.
- G-4: a server that always returns full pages loops with no page cap.
- G-5: records without `full_name` collapse into one entry named `undefined`.
- G-6: `toRepo` checks no types. A string `archived` reaches the report, and a null branch requests `?ref=null`.
- G-7: a token with a newline and trailing space leaks into stderr, because undici trims it before it quotes it.

### Hunt findings: OSV client and fetch limit

Each finding has a probe in the scratchpad folder `hunt2-osv`.

- O-1: an id of `.` or `..` passes the id filter. The request and the report link normalise to a parent path.
- O-2: a failed response body is neither read nor cancelled (backlog 0000029).
- O-3: a body that fails mid-read reports invalid JSON, even on a timeout. No cap limits the body size.
- O-4: `mapLimit` with a limit of 0, a negative number, or NaN returns an array of holes.
- O-5: a JSON string or array body becomes a record with numbered keys.
- S-1: one 404 on a withdrawn advisory drops the advisory data for the whole repo. In the probe, 29 blocks fell to warn.
- S-4: a non-string `next_page_token` ends paging without an error.
- S-5: a network failure keeps only `TypeError`, not its cause code.

### Hunt findings: EPSS and KEV feeds

Each finding has a probe in the scratchpad folder `hunt2-feeds`.

- F-1: a failed feed retries for every repo. ADR-0007 says KEV downloads once per run. A stalled host adds 30 seconds per repo per feed.
- F-2: `unitNumber` accepts blank strings as 0 and `0x1` as 1.
- F-3: a body that stalls after its headers reports invalid JSON, not a timeout.
- F-4: `kev.load()` returns its cached map, so a caller can clear it.
- EPSS and KEV read a body of any size.

### Edge cases that already work

- GitHub: 401, a primary rate limit, 5xx, network errors, bad JSON, an empty list, odd names, and cross-origin redirects.
- OSV: batch splits, short or long results, the 10-page cap, duplicate ids, the shared record request, and the OSV failure warning.
- Feeds: EPSS batch sizes, bad rows, absent CVEs, one batch failing, KEV shapes, and no token on either host.
