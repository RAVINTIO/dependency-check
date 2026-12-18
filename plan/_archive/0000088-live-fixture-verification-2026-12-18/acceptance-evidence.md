# Acceptance evidence - 0000088-live-fixture-verification

- Checks: clean-clone `npm test` passed 1580 with 0 failed. No new baseline failure. Self-corrections: 1.
- Security: overall low, with no critical or high finding.
- Execution: the recorder read live deps.dev bodies for cobra, uuid, and testify, and wrote a 4583-byte fixture. The replay test gave their live first publish times and star counts.
- Search evidence: no program reported missing.
- Docs edit pass: changed docs added fewer than 30 lines, so the agent ran it inline. 1 cycle, 0 edits kept, prose-check exit 0.
- Closed with a reason: Swift live fixtures, as `api.github.com` answers 403 from this session (ADR-0084).
