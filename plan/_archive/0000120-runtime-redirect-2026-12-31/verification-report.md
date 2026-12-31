---
title: "Verification Report - 0000120-runtime-redirect"
summary: "Each acceptance criterion checked by tests and measurement."
---
# Verification Report - 0000120-runtime-redirect

## Setup

The agent ran the redirect tests, the benchmark, the mutation tool, the full suite, the clean-clone test, and the type check.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-183 AC-1: folded target | Unit tests | verified | Joined, decoded, and templated outside URLs count. Relative paths, namespace URLs, unknown values, and comparisons do not |
| REQ-183 AC-2: floor | `npm run benchmark` | verified | Redirect precision 1 and recall 1, and the floor holds both |
| NFR-231: safety | Review | verified | The rule folds tokens and runs no package code |
| NFR-232: cost | Unit test | verified | A file with no navigation call skips the folder |
