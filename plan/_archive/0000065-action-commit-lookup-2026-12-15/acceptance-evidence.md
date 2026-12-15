---
title: "Acceptance Evidence - 0000065-action-commit-lookup"
summary: "Checks, security findings, and execution evidence for the action commit lookup row."
---
# Acceptance Evidence - 0000065-action-commit-lookup

## Checks

- Clean-clone `npm test`: 1458 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-115 | `action-tags.test.mjs` REQ-115 cases |
| REQ-116 | `action-tags.test.mjs` REQ-116 cases |

## Security

No critical or high finding. Overall risk: low.

## Execution

- A bare `tj-actions/changed-files` commit pin read `v41.0.0` from live tags and blocked on GHSA-mrrh-fwg8-r2c3.
- A wrong `# v4.2.0` comment on `actions/checkout` gave way to `v4.1.1`, and the note counts it.

## Docs edit pass

The changed docs added under 30 lines. The agent ran the pass inline in 1 cycle with 0 edits. `prose-check` exit 0.
