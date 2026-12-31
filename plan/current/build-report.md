# Build report - 0000125-campaign-fingerprints

- Parallelism: 1 subagent ran the docs edit pass while the agent wrote the P3 reports. P2 units ran in sequence, as U2 documents U1.
- Self-corrections: 2. The young-redirect and tarball tests expected fewer tarball calls (avoidable with the plan's test impact rows). The seed list missed a third live shape (avoidable with a full sweep in P0).
- Improvement: P0 should sweep the whole campaign account before it fixes the seed list.
- Stops: none. Rework: 2 lines, causes as above.
- Inherited failures: none.
