# Acceptance evidence - 0000089-malicious-corpus-audit

- Checks: clean-clone `npm test` passed 1583 with 0 failed. No new baseline failure. Self-corrections: 1.
- Security: overall low, with no critical or high finding.
- Execution: the live audit caught 10 of 10 npm corpus packages and 0 of 5 PyPI packages without the advisory.
- Search evidence: no program reported missing.
- Docs edit pass: changed docs added fewer than 30 lines, so the agent ran it inline. 1 cycle, 0 edits kept, prose-check exit 0.
- Misses filed: backlog 0000090 (PyPI registry identity) and 0000091 (young npm malware warns only).
