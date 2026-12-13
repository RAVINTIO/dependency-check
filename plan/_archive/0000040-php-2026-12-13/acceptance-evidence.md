---
title: "Acceptance Evidence - 0000040-php"
summary: "Checks, security findings, and execution evidence for the PHP row."
---
# Acceptance Evidence - 0000040-php

## Checks

- Clean-clone `npm test`: 1356 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-082 | `composer-lock.test.mjs` REQ-082 cases |
| REQ-083 | `composer-lock.test.mjs` REQ-083 cases |

## Security

No critical or high finding. Overall risk: low.

## Execution

- symfony/demo: 154 packages, 47 direct, 53 dev, and 4 with advisories. Exit 0.
- composer/composer with no `composer.json`: 36 packages, 0 direct, and a note. Exit 0.
- A lockfile that is not JSON: exit 4.
- Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.

## Docs edit pass

The changed docs added over 30 lines. A subagent ran the pass in 1 cycle with 3 edits. `prose-check` exit 0.
