---
title: "Acceptance Evidence - 0000037-go"
summary: "Checks, security findings, and execution evidence for the Go row."
---
# Acceptance Evidence - 0000037-go

## Checks

- Clean-clone `npm test`: 1339 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-076 | `go-mod.test.mjs` REQ-076 cases |
| REQ-077 | `go-mod.test.mjs` REQ-077 AC-2 and AC-3 |

## Security

No critical or high finding. Overall risk: low.

## Execution

- gin: 33 modules, 16 direct, no hash finding, and 53 standard library advisories on `stdlib`.
- vault with no `go.sum`: 538 modules, 194 direct, and a note for the missing file.
- An unknown directive: exit 4 with the line number.
- Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.

## Docs edit pass

10 docs changed with over 30 added lines. A subagent ran the pass in 1 cycle with 3 edits. `prose-check` exit 0.
