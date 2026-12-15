# Acceptance evidence - 0000077-packagist-nuget-reputation

- Checks: clean-clone `npm test` passed 1530 with 0 failed. No new baseline failure. Self-corrections: 0.
- Security: overall low, with no critical or high finding.
- Execution: live scans blocked a forged `psr/container` dist URL against Packagist and a forged `Serilog` hash against NuGet. Real entries passed.
- Search evidence: no program reported missing.
- Docs edit pass: changed docs added 54 lines, so a subagent ran it. 1 cycle, 3 edits kept, prose-check exit 0.
- Scope note: NuGet gets no reputation check, as it serves no download time series (ADR-0071).
