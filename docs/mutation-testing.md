---
title: "Mutation testing"
summary: "How to run the mutation runner, how to read its report, and the scores the core checks hold."
---
# Mutation testing

The mutation runner changes one piece of code in a module at a time and runs the tests again. A mutant that every test passes marks a gap in the tests. [ADR-0092](adr/0092-mutation-testing.md) records the design. CI checks the JSDoc types of this code with strict `tsc` ([ADR-0097](adr/0097-strict-jsdoc-type-check.md)).

## Run it

1. Run `npm run mutate -- src/scanner/lib/checks/licence.mjs`.
2. Optional: name test files after the module. Without them, the runner picks each test that imports the module.
3. Optional: pass `--jobs n` to limit parallel runs, `--timeout ms` to cap each run, or `--json` for JSON output.
4. Optional: pass `--mutators A,B` to run only those families, or `--exclude-mutators A,B` to drop them. An unknown name exits 2 and lists the known names.
5. Optional: pass `--incremental` to reuse results from the last run. A result stays valid while the Node version and every source file its covering tests load stay the same. The module is one of those files.

The runner copies `src/` to a temp folder. It writes to the working tree only with `--incremental`, and only to `.mutate/incremental.json`, which git ignores. It refuses a module or test path outside `src/`.

The clean run starts each test file alone with V8 coverage on. Each mutant then runs only the files that reach it, one at a time, and stops at the first failure. A mutant run stops after five times the clean time of its files.

## Config and reports

`npm run mutate -- --config mutate.config.json` runs every module the config names. With no arguments, the runner reads `mutate.config.json` from the working folder.

```json
{
  "mutate": ["src/scanner/lib/checks/*.mjs"],
  "tests": { "src/scanner/lib/checks/licence.mjs": ["src/scanner/test/licence.test.mjs"] },
  "excludeMutators": ["NumberLiteral"],
  "thresholds": { "high": 90, "low": 75, "break": 85 },
  "reporters": ["text", "json", "html"],
  "incremental": true
}
```

- `mutate` takes paths and globs under `src/`. The runner skips a module with no test file and warns.
- `tests` names test files per module. Without it, the runner picks each `*.test.mjs` under `src/` that imports the module.
- `mutators`, `excludeMutators`, `timeoutMs`, `jobs`, and `incremental` match the flags.
- A total score below `thresholds.break` exits 1. `high` and `low` colour the HTML report.
- `json` writes `reports/mutation/mutation.json` in the mutation-testing-report-schema version 2 format. `html` writes `mutation.html`, a page with no scripts or outside links. `reportDir` moves both. Git ignores the folder.
- An unknown key, a wrong type, or a path outside `src/` exits 2.

To mark an equivalent mutant, use a Stryker comment. `// Stryker disable next-line EqualityOperator: reason` covers the next line. `// Stryker disable all` covers every line until `// Stryker restore all`. The report counts these as Ignored and leaves them out of the score.

## Mutators

The families follow the StrykerJS names, so a report reads the same as a Stryker report. [ADR-0096](adr/0096-stryker-parity-roadmap.md) records the plan.

| Family | Change |
|--------|--------|
| EqualityOperator | `===` and `!==`, `<` and `<=`, and the other comparisons swap |
| ArithmeticOperator | `+` and `-`, `*` and `/`, and `%` to `*` |
| LogicalOperator | `&&` and `||` swap. `??` becomes `&&` |
| BooleanLiteral | `true` and `false` swap. A `!` goes |
| UnaryOperator | `-x` and `+x` swap. A `~` goes |
| UpdateOperator | `++` and `--` swap |
| AssignmentOperator | `+=` and `-=`, `&&=` and `||=`, and the other compound forms swap |
| StringLiteral | A string empties, or an empty one reads `mutated`. Keys and directives stay |
| ArrayDeclaration | An array literal empties, or an empty one gains an item |
| ObjectLiteral | An object literal empties |
| BlockStatement | A function, branch, or loop body empties |
| ConditionalExpression | An `if` test becomes `true` and `false`. A loop test becomes `false` |
| MethodExpression | `startsWith` and `endsWith`, `some` and `every`, and other pairs swap. `filter`, `sort`, `slice`, `trim`, and similar calls go |
| OptionalChaining | `?.` becomes `.` |
| Regex | A regex loses an anchor or a quantifier, a class flips, or `\d`, `\w`, `\s`, or `\b` swaps case |
| NumberLiteral | `0` and `1` swap. Stryker has no such family |

The runner reads tokens and not a syntax tree. So it has no ternary or operand ConditionalExpression mutants.

## Read the report

- Killed: a test failed, so the tests caught the change.
- Survived: every test passed. The report lists each one with its line, family, and change.
- Timed out: the run passed its time limit. It counts as killed.
- Invalid: the mutant failed to parse. The score leaves it out.
- No coverage: no test file reaches the mutant, so no test runs. The score counts it as missed. The covered score leaves it out.
- Ignored: a disable comment covers the mutant. No test runs, and both scores leave it out.

A survivor whose behaviour matches the original is an equivalent mutant. No test can kill it. The report also counts each outcome per family.

## Scores

With every family:

| Module | Score | Mutants |
|--------|-------|---------|
| `checks/licence.mjs` | 95.3% | 107 |
| `checks/name-traps.mjs` | 93.0% | 185 |
| `checks/registry-identity.mjs` | 92.5% | 616 |
| `checks/known-vulnerability.mjs` | 94.3% | 423 |
| `pypi-info.mjs` | 100% | 188 |
| `cran-info.mjs` | 100% | 218 |
| `rubygems-info.mjs` | 100% | 94 |
| `depsdev-versions.mjs` | 100% | 96 |
| `tools/mutate/tokenise.mjs` | 96.3% | 350 |
| `tools/mutate/mutators.mjs` | 96.7% | 575 |
| `tools/mutate/regex.mjs` | 91.9% | 222 |

With the classic families only (equality, arithmetic, logic, boolean, number, and assignment):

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
