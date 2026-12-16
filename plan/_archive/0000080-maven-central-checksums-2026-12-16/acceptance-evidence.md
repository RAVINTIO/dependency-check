# Acceptance evidence - 0000080-maven-central-checksums

- Checks: clean-clone `npm test` passed 1540 with 0 failed. No new baseline failure. Self-corrections: 1, as a Gradle record with only SHA-256 no longer costs a Maven Central read.
- Security: overall low, with no critical or high finding.
- Execution: a live `--maven` scan of `junit:junit@4.13.2` gave no identity finding. After the agent changed one byte of the cached jar, the scan blocked it at 100 points with `lockfile sha1 hash differs from Maven Central`. Live client calls gave `info` findings for a missing version and an unreachable host.
- Search evidence: no program reported missing. `mvn` is at `/opt/maven/bin/mvn`.
- Docs edit pass: changed docs added 95 lines, so a subagent ran it. 1 cycle, 2 edits kept, prose-check exit 0.
- Scope note: Gradle records hold only SHA-256, so they get no Maven Central comparison (ADR-0075).
