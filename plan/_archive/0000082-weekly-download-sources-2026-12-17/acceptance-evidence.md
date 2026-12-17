# Acceptance evidence - 0000082-weekly-download-sources

- Checks: clean-clone `npm test` passed 1546 with 0 failed. No new baseline failure. Self-corrections: 0.
- Security: overall low, with no critical or high finding.
- Execution: a live read of `requests` with every package counted as young gave 350661202 weekly and 1496525842 monthly downloads. With the real cut-off, it sent no pypistats request.
- Search evidence: no program reported missing.
- Docs edit pass: changed docs added 50 lines, so a subagent ran it. 1 cycle, 1 edit kept, prose-check exit 0.
- Scope note: NuGet, RubyGems, and pub close goal item 3 with a recorded reason, as none serves a 7-day count (ADR-0077).
