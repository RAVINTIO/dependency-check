---
title: "Acceptance Evidence - 0000062-maven-github-mode"
summary: "Checks, security findings, and execution evidence for the Maven GitHub-mode row."
---
# Acceptance Evidence - 0000062-maven-github-mode

## Checks

- Clean-clone `npm test`: 1464 passed, 0 failed. The baseline check found no new failures.
- No lint or typecheck step exists. Archetype gates: none installed.
- `docs-check ship`: ok. `consistency-check`: clean.
- Self-corrections: 1. One older test expected the removed GitHub-mode reason.

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-117 | `maven-github.test.mjs` REQ-117 cases, `scan.test.mjs` REQ-089 AC-2 |
| REQ-118 | `maven-github.test.mjs` REQ-118 cases |

## Security

No critical or high finding. Two medium findings carry mitigations. Overall risk: medium, from the opt-in Maven run.

## Execution

- A GitHub-mode scan with the real resolver: `junit:junit@4.12` and `org.hamcrest:hamcrest-core@1.3`, one tarball call, and no scratch folder left.
- Not verifiable: a scan against the live GitHub API, as the session proxy refuses GitHub API repo reads.

## Docs edit pass

The changed docs added under 30 lines. The agent ran the pass inline in 1 cycle with 0 edits. `prose-check` exit 0.
