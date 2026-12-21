---
title: "Verification Report - 0000105-mutation-reports-config"
summary: "Each acceptance criterion checked by unit tests, fixture runs, and a live config run."
---
# Verification Report - 0000105-mutation-reports-config

## Setup

The agent ran the clean-clone suite, the mutate unit tests, and a live config run on `licence.mjs` and `limit.mjs` with both reporters and break 99.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-168 AC-1: config | Unit tests and live run | verified | Globs, thresholds, jobs, and reporters load. The live run exited 1 below break 99 |
| REQ-168 AC-2: bad config | Unit tests | verified | Unknown keys, bad types, `..` parts, and symlinked modules all fail with exit 2 and one message |
| REQ-169 AC-1: schema JSON | Unit tests and live run | verified | `mutation.json` holds schema v2 fields, 1-based locations, `coveredBy`, and `killedBy` |
| REQ-169 AC-2: HTML | Unit tests and live run | verified | `mutation.html` escapes every value, holds no script, and sets a strict CSP |
| REQ-170 AC-1: next line | Unit tests | verified | A next-line comment ignores the named mutators on the next line only, CRLF included |
| REQ-170 AC-2: ranges | Unit tests | verified | Disable and restore pairs bound a range. An unknown mutator name warns |
