# Acceptance evidence - 0000085-vex-output

- Checks: clean-clone `npm test` passed 1563 with 0 failed. No new baseline failure. Self-corrections: 0.
- Security: overall low, with no critical or high finding.
- Execution: a live `package-lock.json` scan wrote a VEX file with mode 0600 and 5 `in_triage` advisories for `lodash` 4.17.15. The file passed the CycloneDX 1.5 JSON schema.
- Search evidence: no program reported missing.
- Docs edit pass: changed docs added fewer than 30 lines, so the agent ran it inline. 1 cycle, 0 edits kept, prose-check exit 0.
- Scope note: the scanner reads no call paths, so it never sets `not_affected` (ADR-0081).
