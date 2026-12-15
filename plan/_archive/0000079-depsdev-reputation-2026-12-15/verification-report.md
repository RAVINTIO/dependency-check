---
title: "Verification Report - 0000079-depsdev-reputation"
summary: "Acceptance criteria checked by tests and live deps.dev reads."
---
# Verification Report - 0000079-depsdev-reputation

## Setup

The agent scanned a scratch Python project against live services with no token. It also called the deps.dev stats client directly against live deps.dev.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-140 AC-1 new and unused | Test | verified | A PyPI package first published 20 days before the scan with 0 dependents warned at 5 points. A Maven package with 3 dependents gave no finding. No live package fits the case on demand |
| REQ-140 AC-2 older package | CLI scan and live read | verified | The `requests` and `idna` scan gave no reputation finding. A live read of `guava` stopped after the package call with no dependents read |
| REQ-140 AC-3 failed read | Test | verified | A failed deps.dev read gave an `info` finding |
| NFR-163 young only | Test | verified | The old package got no dependents read |
| NFR-164 stability | Test | verified | The full suite passed in a clean clone, 1536 passed and 0 failed |

A live read of `requests` returned 2147 dependents, which confirms the dependents call. A live read of `Newtonsoft.Json` returned `dependents not found`, so NuGet left the row.

Not verifiable: none.
