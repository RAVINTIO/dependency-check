---
title: "Acceptance Evidence - 0000046-github-actions"
summary: "Checks, security findings, and execution evidence for the GitHub Actions row."
---
# Acceptance Evidence - 0000046-github-actions

## Checks

- Clean-clone `npm test`: 1394 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-094 | `workflow-actions.test.mjs` REQ-094 cases, `scan.test.mjs` search skips |
| REQ-095 | `workflow-actions.test.mjs` REQ-095 cases |

## Security

No critical or high finding. The check mitigates S-004, and R-122 accepts S-005. Overall risk: low.

## Execution

- This repo's workflows: 3 records, all allowed. Exit 0.
- `tj-actions/changed-files@v44`: blocked on GHSA-mrrh-fwg8-r2c3 with the pin warning. Exit 1.
- A `uses:` line with no ref: exit 4.
- Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.

## Docs edit pass

The changed docs added over 30 lines. A subagent ran the pass in 1 cycle with 2 edits. `prose-check` exit 0.
