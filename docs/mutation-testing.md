---
title: "Mutation testing"
summary: "How to run the mutation runner, how to read its report, and the scores the core checks hold."
---
# Mutation testing

The mutation runner changes one operator in a module at a time and runs the tests again. A mutant that every test passes marks a gap in the tests. [ADR-0092](adr/0092-mutation-testing.md) records the design.

## Run it

1. Run `npm run mutate -- src/scanner/lib/checks/licence.mjs`.
2. Optional: name test files after the module. Without them, the runner picks each test that imports the module.
3. Optional: pass `--jobs n` to limit parallel runs, `--timeout ms` to cap each run, or `--json` for JSON output.

The runner copies `src/` to a temp folder and never writes to the working tree. It refuses a module or test path outside `src/`. It stops a mutant that runs more than five times as long as the clean run.

## Read the report

- Killed: a test failed, so the tests caught the change.
- Survived: every test passed. The report lists each one with its line and change.
- Timed out: the run passed its time limit. It counts as killed.
- Invalid: the mutant failed to parse. The score leaves it out.

A survivor whose behaviour matches the original is an equivalent mutant. No test can kill it.

## Scores

| Module | Score | Equivalent survivors |
|--------|-------|----------------------|
| `checks/known-vulnerability.mjs` | 93.1% (from 76.6%) | 10 |
| `checks/licence.mjs` | 91.3% | 2 |
| `checks/registry-identity.mjs` | 97.0% (from 79.9%) | 5 |
| `checks/name-traps.mjs` | 92.8% (from 81.2%) | 5 |
