---
title: "Requirement: REQ-164 - Mutator families"
summary: "The runner emits the Stryker mutator families from tokens and bracket pairs."
status: "active"
version: "0.79.0"
---
# Requirement: REQ-164 - Mutator families

**Feature:** 0000103-mutator-breadth
**Source:** US-159
**Priority:** must-have

## User Story

As a maintainer, I see the faults Stryker would inject.

## Functional Requirements
- The tokeniser keeps the text and kind of each string, template, and regex literal, and pairs each bracket.
- Each family lives in its own function with Stryker's name.

## Acceptance Criteria
- [ ] AC-1: Syntax families
  - Given code with strings, arrays, objects, blocks, and `if`, `while`, and `for` conditions
  - When the runner lists its mutants
  - Then it emits StringLiteral, ArrayDeclaration, ObjectLiteral, BlockStatement, and ConditionalExpression mutants, never in import specifiers or object keys
- [ ] AC-2: Operator families
  - Given code with unary, update, and assignment operators, optional chains, and string or array methods
  - When the runner lists its mutants
  - Then it emits UnaryOperator, UpdateOperator, AssignmentOperator, OptionalChaining, and MethodExpression mutants
- [ ] AC-3: Regex
  - Given a regex literal with anchors, classes, shorthand classes, and quantifiers
  - When the runner lists its mutants
  - Then it emits one Regex mutant per anchor removal, class negation, shorthand swap, and quantifier removal

## Dependencies
- None.
