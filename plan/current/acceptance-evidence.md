# Acceptance evidence - 0000086-registry-cache

- Checks: clean-clone `npm test` passed 1573 with 0 failed. No new baseline failure. Self-corrections: 1.
- Security: overall low. Folder ownership and mode checks mitigate one medium finding, a planted entry.
- Execution: two live scans with one cache folder. GET reads fell from 14 to 0, and the run time fell from 927 ms to 206 ms, with the same decisions.
- Search evidence: no program reported missing.
- Docs edit pass: changed docs added fewer than 30 lines, so the agent ran it inline. 1 cycle, 0 edits kept, prose-check exit 0.
- Scope note: the OSV POST and GitHub token reads stay uncached, and the TTL flag waits for a user need (ADR-0082).
