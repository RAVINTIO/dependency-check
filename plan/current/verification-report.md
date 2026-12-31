# Verification Report - 0000126-malware-remeasure

Started: the study script over live registries, the benchmark, and the unit test. Nothing stays running.

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-189 AC-1: tally the results | `node --test src/scanner/test/malware-study.test.mjs` | verified | 2 passed, 0 failed. Counts match for 2 sets with 1 unread record |
| REQ-189 AC-2: run the shipped rules | `node src/scanner/test/fixtures/corpus/malware-study.mjs 200` | verified | Exit 0. 533 read, 6 unread. Hits come from `summariseTar`, `summarisePypiFile`, and `summariseGem` at `malware-study.mjs:68-89`. No spawn or eval in the script |
| REQ-189 AC-3: record the score | `npm run benchmark` and ADR-0110 | verified | Exit 0, all 5 rules at precision 1 and recall 1. ADR-0110 Results lists the live counts |
