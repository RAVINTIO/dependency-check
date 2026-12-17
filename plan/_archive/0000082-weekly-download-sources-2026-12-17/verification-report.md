---
title: "Verification Report - 0000082-weekly-download-sources"
summary: "Acceptance criteria checked by live pypistats.org and deps.dev reads, and tests."
---
# Verification Report - 0000082-weekly-download-sources

## Setup

The agent called the PyPI stats client directly against live deps.dev and live pypistats.org, with a fetch wrapper that counts the requests.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-144 AC-1 spike or unused | Test and live read | verified | The test warned at 10 points on a spike and on 20,000 weekly downloads with 0 dependents. With every package counted as young, a live read of `requests` gave 350661202 weekly and 1496525842 monthly downloads. No live package fits the warn on demand |
| REQ-144 AC-2 old package | Live read | verified | With the real 365-day cut-off, `requests` sent no pypistats request. The wrapper counted 1 pypistats read across both calls |
| REQ-144 AC-3 failed read | Test | verified | A failed read and a 404 each left downloads null, and the no-dependents rule warned at 5 points |
| NFR-169 young only | Live read | verified | As AC-2 |
| NFR-170 stability | Clean-clone suite | verified | 1546 passed, 0 failed |

Not verifiable: none.
