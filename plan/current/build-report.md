# Build report - 0000104-coverage-test-selection

- Parallelism: a subagent built the cache (U2) while the agent built the coverage reader (U1). A review subagent ran in P3 beside the self-mutation run.
- Sequential: U3 waited for U1 and U2, and U4 documented U3.
- Self-corrections: 2. The first cold run took 31 s against a 23 s target, so test files now run without `--test`. The P3 review found 3 defects.
- Improvement: strip runner env such as `NODE_TEST_CONTEXT` in any tool that spawns `node --test` from a test.
- Stops: none. Rework: none.
- Inherited failures: none.
