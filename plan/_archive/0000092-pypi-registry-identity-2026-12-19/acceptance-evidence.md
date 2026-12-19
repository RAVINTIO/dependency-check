---
title: "Acceptance Evidence - 0000092-pypi-registry-identity"
summary: "Checks, security, execution, search, and docs evidence for the PR."
---
# Acceptance Evidence - 0000092-pypi-registry-identity

## Checks

- Clean-clone `npm test`: 1599 passed, 0 failed. Baseline check: no new failing suite.
- `docs-check.mjs check`, `prose-check.mjs check`, and `backlog-index.mjs --check`: clean.
- Archetype gates: none installed. No lint or typecheck step declared.
- Self-corrections: 1 (the `--no-public-lookup` opt-out in REQ-152).

## Security

No critical or high finding. Four low or informational findings, all mitigated. See `security-report.md`.

## Execution

- A live CLI scan blocked `pyhrev99==0.0.1` at 80 and left `requests==2.32.3` clean.
- With `--no-public-lookup`, both records got an `info` finding and no PyPI read.
- The live corpus audit caught 5 of 5 PyPI records, up from 0 of 5 in ADR-0085.
- REQ-153 AC-2 is `not-verifiable` live, as no young project is stable to pin. A unit test covers it.

## Search

No check reported a missing program.

## Docs edit pass

Changed docs: `checks.md`, `python-lockfiles.md`, `usage.md`, `lockfile-forms.md`, `decisions-index.md`, and `architecture-overview.md`. The pass ran inline in 1 cycle, with no change. The diff adds more than 30 lines, but 78 of them restore `architecture-overview.md` verbatim from its parent commit. The new prose adds under 30 lines, so the pass ran inline. Final `prose-check.mjs check` exit code: 0.
