---
title: "Verification Report - 0000112-shared-baseline-red-marker"
summary: "Each acceptance criterion checked by pack tests and a rerun over every archived build log."
---
# Verification Report - 0000112-shared-baseline-red-marker

## Setup

The agent ran the new pack tests, the full pack suite, the clean-clone suites, and `build-log-check` over every archived build log.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-177 AC-1: accept | Pack test | verified | A shared line for 3 subagent units in batch 1 gives no finding |
| REQ-177 AC-2: refuse | Pack tests | verified | An inline unit, units from 2 batches, and a unit missing from the plan each give a finding. 3 separate RED lines with one time still fail |
| NFR-219: integrity | Pack tests | verified | The mark script refuses 1 unit, repeated units, a GREEN, and `--class` with `--shared` |
| NFR-220: compatibility | Rerun | verified | Every archived build log keeps its result |
