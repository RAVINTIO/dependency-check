---
title: "Acceptance Evidence - 0000041-dotnet"
summary: "Checks, security findings, and execution evidence for the .NET row."
---
# Acceptance Evidence - 0000041-dotnet

## Checks

- Clean-clone `npm test`: 1362 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 0.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-084 | `nuget-lock.test.mjs` REQ-084 cases |
| REQ-085 | `nuget-lock.test.mjs` REQ-085 cases |

## Security

No critical or high finding. Overall risk: low.

## Execution

- bitwarden Api: 159 packages, 14 direct, and 4 with advisories. Exit 0.
- bitwarden Core: 145 packages, 48 direct, and no hash finding. Exit 0.
- A lockfile with `version` 3: exit 4.
- Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.

## Docs edit pass

The changed docs added over 30 lines. A subagent ran the pass in 1 cycle with 1 edit. `prose-check` exit 0.
