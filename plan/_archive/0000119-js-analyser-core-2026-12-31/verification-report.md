---
title: "Verification Report - 0000119-js-analyser-core"
summary: "Each acceptance criterion checked by tests and measurement."
---
# Verification Report - 0000119-js-analyser-core

## Setup

The agent ran the folder tests, the mutation tool, the full suite, and the type check.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-182 AC-1: fold | Unit tests | verified | Literals, joins, templates, names, and the listed decodes fold. Calls, properties, and unknown names yield no value |
| REQ-182 AC-2: bounds | Unit tests | verified | The token, depth, and length caps each stop the work. A 5 MB file folds in under 1 second |
| NFR-229: safety | Review | verified | The module holds no `eval`, `Function`, or `vm` call |
| NFR-230: speed | Unit test | verified | Under 1 second for 5 MB |
