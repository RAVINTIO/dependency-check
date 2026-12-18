---
title: "Verification Report - 0000086-registry-cache"
summary: "Acceptance criteria checked by two live scans with a request counter, and the test suite."
---
# Verification Report - 0000086-registry-cache

## Setup

The agent scanned a scratch `package-lock.json` with `lodash`, `debug`, and `chalk` twice against live services with no token. Both runs shared one `--cache-dir`. A fetch wrapper under the cache counted network reads.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-148 AC-1 cache hit | Live scans and test | verified | Run 1 sent 14 GET and 1 POST in 927 ms. Run 2 sent 0 GET and 1 POST in 206 ms. Both gave `allow 0, warn 3, block 0` |
| REQ-148 AC-2 cache bypass | Live scans and test | verified | The OSV POST went to the network on both runs. Tests covered the TTL, token, cookie, and 404 cases |
| REQ-148 AC-3 control and faults | Test | verified | `--no-cache` sent the same reads twice. `XDG_CACHE_HOME` set the folder. A corrupt entry, a file in place of the folder, and a folder others can write all fell back to the network |
| NFR-177 fewer reads | Live scans | verified | 14 GET reads fell to 0 |
| NFR-178 private files | Live scan and test | verified | The folder read `drwx------` and all 14 entries read `-rw-------` |
| NFR-179 stability | Clean-clone suite | verified | 1573 passed, 0 failed |

Not verifiable: none.
