# Acceptance evidence - 0000078-pub-hex-reputation

- Checks: clean-clone `npm test` passed 1533 with 0 failed. No new baseline failure. Self-corrections: 0.
- Security: overall low, with no critical or high finding.
- Execution: live scans blocked a forged `path` hash against pub.dev and a forged `decimal` hash against hex.pm. Real hashes passed.
- Search evidence: no program reported missing.
- Docs edit pass: changed docs added 53 lines, so a subagent ran it. 1 cycle, 0 edits, prose-check exit 0.
- Scope note: pub gets no reputation check, as pub.dev serves a 30-day count only. Hex gets no spike rule, as hex.pm serves no monthly count (ADR-0072).
