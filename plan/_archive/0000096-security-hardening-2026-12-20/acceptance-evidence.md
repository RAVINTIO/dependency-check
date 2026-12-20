---
title: "Acceptance Evidence - 0000096-security-hardening"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000096-security-hardening

## Checks

- Clean-clone `npm test`: 1652 passed, 0 failed. Baseline check: no new failing suite.
- `docs-check.mjs check`, `prose-check.mjs check`, and `backlog-index.mjs --check`: clean.
- Archetype gates: none installed. No lint or typecheck step declared.
- Self-corrections: 2. A P3 review subagent found that coloured sbt paths dropped out and that refusing redirects lost renamed repos.

## Security

No critical or high finding. Two medium findings fixed, and the low findings fixed. See `security-report.md`.

## Execution

- A CLI scan of a root whose `package-lock.json` links outside it exited 4 with "package-lock.json is a symbolic link". The outside content appeared in no output.
- 40k characters of hostile sbt output took 596 ms on `origin/main`. 400k characters took 1 ms with this code.

## Mutation checks

Each new test failed when the agent or a subagent undid its fix. Examples: the colour strip, the origin check, the yarn null prototype, and the pubspec encoding.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `usage.md`, `decisions-index.md`, `architecture-overview.md`, and ADR-0091. The pass ran inline in 1 cycle, with no change. Final `prose-check.mjs check` exit code: 0.
