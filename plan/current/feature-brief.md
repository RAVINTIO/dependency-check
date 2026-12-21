---
title: "Feature Brief - mutator-breadth"
summary: "The mutation runner gains the Stryker mutator families, each named and selectable."
status: "approved"
version: "0.79.0"
---
# Feature Brief - mutator-breadth

**Feature ID:** 0000103-mutator-breadth

## Business Goal

The human asked for the flexibility of StrykerJS with no new dependency. The runner swaps six kinds of token. Stryker mutates strings, arrays, objects, method calls, optional chaining, blocks, conditions, and regex too. A narrow mutator set inflates the score.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Mutator families | As a maintainer, I see the faults Stryker would inject, so the score means the same | must-have | 1 |
| Mutator selection | As a maintainer, I pick or drop mutator families per run, and see counts per family | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Mutator families, mutator selection | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | The developer tool under `src/scanner/tools/` gains mutator modules |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Mutation reports in a temp folder | scanner tools | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| mutate.mjs | node --test | child process, no shell | Exit code 0 means the mutant survived |

## Stack

| Concern | Decision |
|---------|----------|
| Language | JavaScript (ESM) with JSDoc types |
| Runtime | Node.js 22 |
| Framework | none |
| Frontend | none |
| Database | none |
| ORM | none |
| Testing | `node:test` |
| IaC | none |
| Cloud | none |
| Compute | local CLI |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- Mutators with Stryker's names: EqualityOperator, ArithmeticOperator, LogicalOperator, BooleanLiteral, UnaryOperator, UpdateOperator, AssignmentOperator, StringLiteral, ArrayDeclaration, ObjectLiteral, MethodExpression, OptionalChaining, BlockStatement, ConditionalExpression, and Regex.
- `--mutators` and `--exclude-mutators` flags, and counts per mutator in the report.
- Re-scoring the four core checks, with any gap filed to the backlog.

### Out of Scope
- Test selection by coverage (row 0000104).
- Config file, schema reports, thresholds, and disable comments (row 0000105).

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Validity | At most 10% of mutants in a core check fail to load | Runner report |
| Isolation | A run never changes the working tree | Existing hash test |

## Constraints and Assumptions

### Constraints
- Zero dependencies, runtime or dev (ADR-0002).

### Assumptions
- Tokens plus bracket matching find each family without a full parser. Impact if wrong: more invalid mutants, which the report lists apart.

## Scenario Paths

**Happy path:**

> The maintainer runs the runner on one module. The report lists survivors with their mutator name and counts per mutator.

**First-run path:**

> No state persists. Each run builds its own temp copy and removes it.

**Error / sad path:**

> The maintainer names an unknown mutator. The runner prints the known names and exits 2.

**Cross-session continuity:**

> Each run prints its own report and leaves no file in the repo.

## Acceptance Criteria

- [ ] AC-1: The runner emits StringLiteral, ArrayDeclaration, ObjectLiteral, BlockStatement, and ConditionalExpression mutants in code, never in import specifiers or object keys.
- [ ] AC-2: The runner emits UnaryOperator, UpdateOperator, AssignmentOperator, OptionalChaining, MethodExpression, and Regex mutants.
- [ ] AC-3: Each mutant carries its mutator name. `--mutators` and `--exclude-mutators` filter by name, and the report counts each mutator.
