# Acceptance evidence - 0000074-cran-registry-checks

- Checks: clean-clone `npm test` passed 1521 with 0 failed. No new baseline failure. Self-corrections: 1, a test fixture with a mixed-case repo name.
- Security: overall low, with no critical or high finding.
- Execution: a live scan warned on the `Rcpp` GPL licence and gave `jsonlite` a low Scorecard finding from its GitHub link.
- Search evidence: no program reported missing.
- Docs edit pass: changed docs added 50 lines, mostly the new ADR, so a subagent ran it. 1 cycle, 4 edits, prose-check exit 0.
