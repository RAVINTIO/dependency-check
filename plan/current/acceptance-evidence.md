# Acceptance evidence - 0000079-depsdev-reputation

- Checks: clean-clone `npm test` passed 1536 with 0 failed. No new baseline failure. Self-corrections: 1, NuGet left the row after a live read.
- Security: overall low, with no critical or high finding.
- Execution: a live scan of `requests` and `idna` gave no reputation finding. A live read returned 2147 dependents for `requests`.
- Search evidence: no program reported missing.
- Docs edit pass: changed docs added 51 lines, so a subagent ran it. 1 cycle, 1 edit kept, prose-check exit 0.
- Scope note: Go, NuGet, and Swift get no reputation check, as deps.dev serves no dependents for them (ADR-0073).
