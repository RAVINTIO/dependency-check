# Acceptance evidence - 0000076-crates-gems-reputation

- Checks: clean-clone `npm test` passed 1527 with 0 failed. No new baseline failure. Self-corrections: 1, an ecosystem list placed above its constants.
- Security: overall low, with no critical or high finding.
- Execution: live scans blocked a forged `ryu` hash against crates.io and a forged `rake` hash against RubyGems. Real hashes passed.
- Search evidence: no program reported missing.
- Docs edit pass: changed docs added 54 lines, so a subagent ran it. 2 cycles, 1 edit kept, prose-check exit 0.
- Scope note: RubyGems gets no reputation check, as it serves no download time series (ADR-0070).
