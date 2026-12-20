# Build report - 0000097-mutation-testing

- Parallelism: one subagent built the runner. Four subagents then raised the scores of four checks at once, with disjoint test files. One review subagent ran in P3, beside the clean-clone suite.
- Sequential: U1 came first, as U2 to U5 ran the runner. U6 docs waited for U1 to U5.
- Self-corrections: 2. The agent bounded the per-mutant timeout and stopped whole process groups. The P3 review found path traversal and tokeniser gaps.
- Improvement: add the runner to CI for the four checks once a run takes under a minute.
- Stops: none. Rework: the P3 review fixes.
- Inherited failures: none.
