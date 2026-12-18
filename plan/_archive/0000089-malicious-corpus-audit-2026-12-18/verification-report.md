---
title: "Verification Report - 0000089-malicious-corpus-audit"
summary: "Acceptance criteria checked by a live recorder run, a live audit, and the offline test."
---
# Verification Report - 0000089-malicious-corpus-audit

## Setup

The agent ran the recorder against the live OSV bucket. It then ran the audit live with the default checks, apart from the source, capability, and import scans.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-151 AC-1 recorder | Live run | verified | The recorder wrote 10 npm and 5 PyPI `MAL-` records at `2026-12-18T02:51:38.427Z` |
| REQ-151 AC-2 audit | Live run | verified | The audit gave each package its checks. npm: `registry-identity` caught 10 of 10, with 5 blocks and 5 warns. PyPI: no check caught any |
| REQ-151 AC-3 misses | Offline test and live run | verified | `classify` counts a package flagged only by `known-vulnerability` as a miss. Backlog entries 0000090 and 0000091 hold the gaps |
| NFR-184 no corpus code | Code review | verified | The audit turns off source and capability diffs |
| NFR-185 offline suite | Test | verified | `corpus-audit.test.mjs` reads only the committed corpus |

Clean-clone suite: 1583 passed, 0 failed.

The first live run showed `integrity-missing` on every package, because the audit lockfile holds no hashes. The agent set it aside as an audit artefact and added a test for that.
