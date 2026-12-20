---
title: "Verification Report - 0000100-module-split"
summary: "Each acceptance criterion checked by export comparison, line counts, and the suite."
---
# Verification Report - 0000100-module-split

## Setup

Two subagents compared the export names of each old file before and after the move. The agent ran the clean-clone suite and counted lines.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-162 AC-1: scan split | Export comparison | verified | `scan.mjs` went from 795 to 296 lines with the same 16 exports. Four modules under `lib/scan/` |
| REQ-162 AC-2: registry data split | Export comparison | verified | `registry-data.mjs` went from 648 to 52 lines with the same 33 exports. Seven modules under `lib/registry-data/` |
| REQ-162 AC-3: same behaviour | Suite and line counts | verified | 1921 of 1921 pass. The largest new module has 237 lines. No module under the new folders imports its parent |
