# Acceptance evidence - 0000084-sarif-output

- Checks: clean-clone `npm test` passed 1557 with 0 failed. No new baseline failure. Self-corrections: 0.
- Security: overall low, with no critical or high finding.
- Execution: a live `package-lock.json` scan wrote a SARIF 2.1.0 file with mode 0600 and 6 `warning` results on `package-lock.json`.
- Search evidence: no program reported missing.
- Docs edit pass: changed docs added fewer than 30 lines, so the agent ran it inline. 1 cycle, 0 edits kept, prose-check exit 0.
- Scope note: the GitHub upload stays with the owner's CI (ADR-0080).
