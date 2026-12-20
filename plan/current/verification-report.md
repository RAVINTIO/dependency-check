---
title: "Verification Report - 0000097-mutation-testing"
summary: "Each acceptance criterion checked by running the mutation runner."
---
# Verification Report - 0000097-mutation-testing

## Setup

The agent and four subagents ran `npm run mutate` on each check module. The runner cleaned up its temp trees, and `pgrep` found no stray process.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-158 AC-1: token mutants | Unit run | verified | Strings, comments, regex, and template text give no mutant. `/` after `++` mutates |
| REQ-158 AC-2: isolated run | Unit run with hashes | verified | The hash of `src/scanner/lib` held. A path outside `src/` fails before any write |
| REQ-158 AC-3: report | Live run on `name-traps` | verified | 69 mutants, counts and survivors listed, 17 s |
| REQ-159 AC-1: score | Live runs | verified | registry-identity 97.0%, known-vulnerability 93.1%, name-traps 92.8%, licence 91.3% |
| REQ-159 AC-2: equivalent mutants | Subagent review | verified | See the list below |
| REQ-159 AC-3: exact asserts | Review | verified | New tests compare whole findings or exact values |

## Equivalent survivors

- registry-identity: `hashed` flips on `match` and `differ`, which no caller reads. `Math.max(0 -> 1)` in two day counts floors to 0. `<` to `<=` on equal upload times.
- known-vulnerability: five changes to the `v` strip, which `compareVersions` repeats. A loop bound reaching undefined. `>` to `>=` on values known to differ. Three `??` to `||` where no falsy value can arrive.
- name-traps: two length-order changes with equal results, two `??` to `||` on arrays, and `>=` to `>` at an equal rank.
- licence: `&&` to `||` on a non-object `versions`, and `??` to `||` where the value is never empty.
