# Acceptance evidence - 0000072-private-registry-hosts

- Checks: clean-clone `npm test` passed 1515 with 0 failed. No new baseline failure. Self-corrections: 0.
- Security: overall low, with no critical or high finding. S-003 records the OSV name match.
- Execution: live scans showed private `iconsax` and `ejabberd` with no finding. Public `pedantic` and `phoenix_html` kept their warns.
- Search evidence: no program reported missing.
- Docs edit pass: changed docs added 43 lines, mostly the new ADR, so a subagent ran it. 1 cycle, 1 edit (ADR-0066 Context actor), prose-check exit 0.
