# Acceptance evidence - 0000075-hackage-registry-checks

- Checks: clean-clone `npm test` passed 1524 with 0 failed. No new baseline failure. Self-corrections: 0.
- Security: overall low, with no critical or high finding.
- Execution: a live scan warned on the deprecated `aeson` 0.7.0.0 and the GPL `hledger-lib` 1.32.
- Search evidence: no program reported missing.
- Docs edit pass: changed docs added 49 lines, mostly the new ADR, so a subagent ran it. 1 cycle, 3 edits, prose-check exit 0.
