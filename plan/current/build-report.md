# Build report - 0000103-mutator-breadth

- Parallelism: a subagent built the Regex family (U3) while the agent built the other families (U2). In P3, three subagents ran at once: one review and two test passes on disjoint files.
- Sequential: U4 waited for U2 and U3, and U5 waited for the U4 scores.
- Self-corrections: 2. The P3 review found 6 defects, one of them a crash. The tokeniser tests found 2 more.
- Improvement: run the runner on its own modules inside P2, before review. The new modules scored 74.5% and 84.0% at first.
- Stops: none. Rework: none.
- Inherited failures: none.
