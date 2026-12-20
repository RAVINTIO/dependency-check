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
| `cpp-manifests.mjs` | 96.8% (from 73.7%) | 3 |
| `cpp-ports.mjs` | 92.3% (from 76.9%) | 3 |
| `gradle-verification.mjs` | 100% (from 66.7%) | 0 |
| `hackage-info.mjs` | 89.3% (from 67.9%) | 3 |
| `hex-info.mjs` | 100% (from 77.3%) | 0 |
| `limit.mjs` | 100% (from 85.7%) | 0 |
| `packagist-info.mjs` | 96.3% (from 66.7%) | 1 |
| `pub-info.mjs` | 100% (from 89.7%) | 0 |
| `pubspec-lock.mjs` | 97.2% (from 78.9%) | 2 |
| `registry-data.mjs` | 96.1% (from 59.8%) | 9 |
| `swift-resolved.mjs` | 97.0% (from 21.2%) | 1 |
| `actions-info.mjs`, `swift-info.mjs`, `repo-files.mjs` | 100% | 0 |
