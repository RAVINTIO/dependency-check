---
title: "Acceptance Evidence - 0000039-ruby"
summary: "Checks, security findings, and execution evidence for the Ruby row."
---
# Acceptance Evidence - 0000039-ruby

## Checks

- Clean-clone `npm test`: 1349 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-080 | `gemfile-lock.test.mjs` REQ-080 cases |
| REQ-081 | `gemfile-lock.test.mjs` REQ-081 cases |

## Security

No critical or high finding. Overall risk: low.

## Execution

- rails: 219 gems, 107 direct, and 20 gems with advisories. Exit 1.
- discourse: 293 gems, 168 direct, and no hash finding. Exit 0.
- A spec line the parser cannot read: exit 4.
- Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.

## Docs edit pass

The changed docs added over 30 lines. A subagent ran the pass in 1 cycle with 2 edits. `prose-check` exit 0.
