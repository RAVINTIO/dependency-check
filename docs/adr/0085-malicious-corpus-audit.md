---
title: "ADR 0085: Malicious corpus audit"
summary: "How a corpus of recent OSV malware records measures what the checks catch before an advisory exists."
status: "accepted"
component: "scanner"
version: "0.69.0"
---
# ADR-0085 - Malicious corpus audit

**Feature:** 0000089-malicious-corpus-audit
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-18T02:50:53Z

## Context

Goal item 4 asks the agent to run every check against known-malicious packages and file each miss. The `known-vulnerability` check blocks any package with an OSV malware advisory. That proves nothing about new malware, which has no advisory yet. The OSV bucket on `osv-vulnerabilities.storage.googleapis.com` lists every `MAL-` record and answers from this session.

## Decision

- `test/fixtures/corpus/record-corpus.mjs` takes the 10 newest npm and 5 newest PyPI `MAL-` records that name a version. It writes `malicious-corpus.json` with the record time.
- `test/fixtures/corpus/audit.mjs` builds a `package-lock.json` and a `requirements.txt` from the corpus and runs `runScan` live. It turns off source and capability diffs, so it reads metadata only.
- A package counts as caught when any check other than `known-vulnerability` warns or blocks. Otherwise it counts as a miss.
- The agent files one backlog entry per ecosystem and gap.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Run the audit inside `npm test` | CI must run offline, and registries remove malware fast | Rejected |
| A random sample across all years | Old records mostly point at removed versions and say little about new malware | Rejected |
| Keep source and capability diffs on | They download malicious tarballs into the session | Rejected |

## Result on 2026-12-18

| Ecosystem | Caught without the advisory | Block | Warn | Miss |
|-----------|-----------------------------|-------|------|------|
| npm | 10 of 10 | 5 | 5 | 0 |
| PyPI | 0 of 5 | 0 | 0 | 5 |

- `registry-identity` blocked 5 npm versions that npm had removed. It warned on 5 young npm packages, along with `maintenance-health`.
- No check flagged a PyPI package. PyPI is missing from `IDENTITY_ECOSYSTEMS`, and all 5 versions answer 404 on PyPI.
- `integrity-missing` fired on every package because the audit lockfile holds no hashes. The audit sets it aside as an artefact.
- Backlog entries 0000090 and 0000091 hold the two gaps.

## Consequences

- The audit result is a point-in-time measure. A rerun gives a fresh one.
- Each miss becomes a backlog entry for a later goal.
