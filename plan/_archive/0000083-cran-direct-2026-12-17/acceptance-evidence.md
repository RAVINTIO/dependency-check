# Acceptance evidence - 0000083-cran-direct

- Checks: clean-clone `npm test` passed 1549 with 0 failed. No new baseline failure. Self-corrections: 0.
- Security: overall low, with no critical or high finding.
- Execution: a live `renv.lock` scan warned `rgdal` 1.6-7 as `package archived on CRAN` and allowed `jsonlite` 2.0.0. A live read of `jsonlite` 2.0.0 sent one CRAN request and no mirror request.
- Search evidence: no program reported missing.
- Docs edit pass: changed docs added 45 lines, so a subagent ran it. 1 cycle, 1 edit kept, prose-check exit 0.
- Scope note: Bioconductor keeps the r-hub mirror, as the north star names CRAN only (ADR-0078).
