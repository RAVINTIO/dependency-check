# Build report - 0000051-cpp-inventory

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 156 | 0 |
| P1 Plan | 0 | primary | 1 | 74 | 0 |
| P2 Implement | 0 | primary | 3 | 222 | 0 |
| P3 Validate and Accept | 1 | primary | 0 | 53 | 0 |
| P4 Ship | 0 | primary | 0 | 8 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000051-cpp-inventory

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. U1 to U3 shared one test file, so the units ran in sequence.

## Self-corrections

- U1: `cargo-lock.test.mjs` expected every adapter in the vulnerability check. Avoidable: the P1 test impact scan did not grep for `ADAPTERS.map`.

## Improvement suggestions

- P1: the test impact scan should grep for tests that compare a check's ecosystems with every adapter.
- P3: public `vcpkg.json` files served as real samples. No public `conan.lock` path answered, so the Conan sample came from the documented form.

## Stops

Stops: none. One `Rework:` line: REQ-104 (U1), from the Rust vulnerability test.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-104) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 3 | 1 |
| content | inline | 1 | 0 |
